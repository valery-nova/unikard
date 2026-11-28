use anchor_lang::prelude::*;

declare_id!("8GCPAAy96d9F11FMhdg5pmj2PnzkQjrA39XPmg2BiLC6");

pub const MAX_ISSUERS: usize = 20;
pub const MAX_CREDENTIAL_ID_LEN: usize = 64;

#[program]
pub mod proofpass_registry {
    use super::*;

    /// Initializes the registry and defines the admin authority.
    /// Can only be called once (the PDA is created with `init`).
    pub fn initialize_registry(ctx: Context<InitializeRegistry>) -> Result<()> {
        let registry = &mut ctx.accounts.registry;
        registry.admin = ctx.accounts.admin.key();
        registry.issuers.clear();
        Ok(())
    }

    /// Adds an issuer wallet authorized to issue credentials. Admin only.
    pub fn add_issuer(ctx: Context<ManageIssuer>, issuer: Pubkey) -> Result<()> {
        let registry = &mut ctx.accounts.registry;
        require!(!registry.issuers.contains(&issuer), ProofpassError::IssuerExists);
        require!(
            registry.issuers.len() < MAX_ISSUERS,
            ProofpassError::TooManyIssuers
        );
        registry.issuers.push(issuer);
        Ok(())
    }

    /// Removes an issuer wallet. Admin only.
    pub fn remove_issuer(ctx: Context<ManageIssuer>, issuer: Pubkey) -> Result<()> {
        let registry = &mut ctx.accounts.registry;
        let before = registry.issuers.len();
        registry.issuers.retain(|i| *i != issuer);
        require!(registry.issuers.len() < before, ProofpassError::IssuerNotFound);
        Ok(())
    }

    /// Issues a credential: stores only the SHA-256 hash and public keys.
    /// The credential content stays off-chain in Supabase.
    pub fn issue_credential(
        ctx: Context<IssueCredential>,
        credential_id: String,
        student: Pubkey,
        credential_hash: [u8; 32],
        expires_at: i64,
    ) -> Result<()> {
        require!(
            !credential_id.is_empty() && credential_id.len() <= MAX_CREDENTIAL_ID_LEN,
            ProofpassError::InvalidCredentialId
        );
        let now = Clock::get()?.unix_timestamp;
        require!(expires_at > now, ProofpassError::InvalidExpiration);
        require!(
            credential_hash != [0u8; 32],
            ProofpassError::EmptyCredentialHash
        );
        require!(
            ctx.accounts.registry.issuers.contains(&ctx.accounts.issuer.key()),
            ProofpassError::UnauthorizedIssuer
        );

        let credential = &mut ctx.accounts.credential;
        credential.issuer = ctx.accounts.issuer.key();
        credential.student = student;
        credential.credential_hash = credential_hash;
        credential.issued_at = now;
        credential.expires_at = expires_at;
        credential.revoked = false;
        Ok(())
    }

    /// Revokes a credential. Only the issuing wallet or the admin can revoke.
    pub fn revoke_credential(ctx: Context<RevokeCredential>, _credential_id: String) -> Result<()> {
        let authority = ctx.accounts.authority.key();
        let credential_issuer = ctx.accounts.credential.issuer;
        let admin = ctx.accounts.registry.admin;
        require!(!ctx.accounts.credential.revoked, ProofpassError::AlreadyRevoked);
        require!(
            authority == credential_issuer || authority == admin,
            ProofpassError::UnauthorizedRevoker
        );
        ctx.accounts.credential.revoked = true;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializeRegistry<'info> {
    #[account(
        init,
        payer = admin,
        space = 8 + Registry::INIT_SPACE,
        seeds = [b"registry"],
        bump
    )]
    pub registry: Account<'info, Registry>,
    #[account(mut)]
    pub admin: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(issuer: Pubkey)]
pub struct ManageIssuer<'info> {
    #[account(
        mut,
        has_one = admin @ ProofpassError::UnauthorizedAdmin
    )]
    pub registry: Account<'info, Registry>,
    pub admin: Signer<'info>,
}

#[derive(Accounts)]
#[instruction(credential_id: String)]
pub struct IssueCredential<'info> {
    #[account(
        seeds = [b"registry"],
        bump
    )]
    pub registry: Account<'info, Registry>,
    #[account(
        init,
        payer = issuer,
        space = 8 + Credential::INIT_SPACE,
        seeds = [b"credential", issuer.key().as_ref(), credential_id.as_bytes()],
        bump
    )]
    pub credential: Account<'info, Credential>,
    #[account(mut)]
    pub issuer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(credential_id: String)]
pub struct RevokeCredential<'info> {
    #[account(
        seeds = [b"registry"],
        bump
    )]
    pub registry: Account<'info, Registry>,
    #[account(
        mut,
        seeds = [b"credential", issuer.key().as_ref(), credential_id.as_bytes()],
        bump,
        constraint = credential.issuer == issuer.key() @ ProofpassError::IssuerMismatch
    )]
    pub credential: Account<'info, Credential>,
    /// CHECK: only used as the seed component and compared against the stored issuer; never deserialized.
    pub issuer: UncheckedAccount<'info>,
    pub authority: Signer<'info>,
}

#[account]
pub struct Registry {
    pub admin: Pubkey,
    pub issuers: Vec<Pubkey>,
}

impl Registry {
    pub const INIT_SPACE: usize = 32 + 4 + MAX_ISSUERS * 32;
}

#[account]
#[derive(InitSpace)]
pub struct Credential {
    pub issuer: Pubkey,
    pub student: Pubkey,
    pub credential_hash: [u8; 32],
    pub issued_at: i64,
    pub expires_at: i64,
    pub revoked: bool,
}

#[error_code]
pub enum ProofpassError {
    #[msg("Wallet is not an authorized issuer")]
    UnauthorizedIssuer,
    #[msg("Only the admin can manage issuers")]
    UnauthorizedAdmin,
    #[msg("Only the issuer or admin can revoke a credential")]
    UnauthorizedRevoker,
    #[msg("Issuer already exists in the registry")]
    IssuerExists,
    #[msg("Issuer not found in the registry")]
    IssuerNotFound,
    #[msg("Maximum number of issuers reached")]
    TooManyIssuers,
    #[msg("Credential is already revoked")]
    AlreadyRevoked,
    #[msg("Expiration must be in the future")]
    InvalidExpiration,
    #[msg("Credential hash cannot be all zeros")]
    EmptyCredentialHash,
    #[msg("Invalid credential id")]
    InvalidCredentialId,
    #[msg("Issuer does not match the credential")]
    IssuerMismatch,
}
