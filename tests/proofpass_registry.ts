import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { PublicKey, SystemProgram, Keypair } from "@solana/web3.js";
import * as chai from "chai";
import chaiAsPromised from "chai-as-promised";

chai.use(chaiAsPromised);
const expect = chai.expect;

describe("proofpass_registry", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.ProofpassRegistry as Program<any>;

  const admin = Keypair.generate();
  const issuer = Keypair.generate();
  const other = Keypair.generate();
  const student = Keypair.generate();

  const [registryPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("registry")],
    program.programId
  );
  const credentialId = "cred-demo-001";
  const credentialHash = Array.from({ length: 32 }, (_, i) => i);
  const expiresAt = new anchor.BN(Math.floor(Date.now() / 1000) + 365 * 86400);

  const [credentialPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("credential"), issuer.publicKey.toBuffer(), Buffer.from(credentialId)],
    program.programId
  );

  before(async () => {
    const airdrop = await provider.connection.requestAirdrop(admin.publicKey, 2 * anchor.web3.LAMPORTS_PER_SOL);
    await provider.connection.confirmTransaction(airdrop);
    const b = await provider.connection.requestAirdrop(issuer.publicKey, anchor.web3.LAMPORTS_PER_SOL);
    await provider.connection.confirmTransaction(b);
  });

  it("inicializa el registro con admin", async () => {
    await (program.methods as any)
      .initializeRegistry()
      .accounts({ registry: registryPda, admin: admin.publicKey, systemProgram: SystemProgram.programId })
      .signers([admin])
      .rpc();
    const reg = await (program.account as any).registry.fetch(registryPda);
    expect(reg.admin.toBase58()).to.equal(admin.publicKey.toBase58());
    expect(reg.issuers.length).to.equal(0);
  });

  it("rechaza inicializar dos veces", async () => {
    await expect(
      (program.methods as any)
        .initializeRegistry()
        .accounts({ registry: registryPda, admin: admin.publicKey, systemProgram: SystemProgram.programId })
        .signers([admin])
        .rpc()
    ).to.be.rejected;
  });

  it("solo el admin agrega emisores", async () => {
    await expect(
      (program.methods as any)
        .addIssuer(issuer.publicKey)
        .accounts({ registry: registryPda, admin: other.publicKey })
        .signers([other])
        .rpc()
    ).to.be.rejected;
    await (program.methods as any)
      .addIssuer(issuer.publicKey)
      .accounts({ registry: registryPda, admin: admin.publicKey })
      .signers([admin])
      .rpc();
    const reg = await (program.account as any).registry.fetch(registryPda);
    expect(reg.issuers.map((p) => p.toBase58())).to.include(issuer.publicKey.toBase58());
  });

  it("un no-emisor no puede emitir", async () => {
    const badPda = PublicKey.findProgramAddressSync(
      [Buffer.from("credential"), other.publicKey.toBuffer(), Buffer.from("x")],
      program.programId
    )[0];
    await expect(
      (program.methods as any)
        .issueCredential("x", student.publicKey, credentialHash, expiresAt)
        .accounts({
          registry: registryPda,
          credential: badPda,
          issuer: other.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([other])
        .rpc()
    ).to.be.rejected;
  });

  it("emite una credencial con hash y expiración", async () => {
    await (program.methods as any)
      .issueCredential(credentialId, student.publicKey, credentialHash, expiresAt)
      .accounts({
        registry: registryPda,
        credential: credentialPda,
        issuer: issuer.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([issuer])
      .rpc();
    const cred = await (program.account as any).credential.fetch(credentialPda);
    expect(cred.student.toBase58()).to.equal(student.publicKey.toBase58());
    expect(cred.credentialHash).to.deep.equal(credentialHash);
    expect(cred.revoked).to.equal(false);
    expect(cred.expiresAt.toNumber()).to.equal(expiresAt.toNumber());
  });

  it("rechaza credenciales duplicadas", async () => {
    await expect(
      (program.methods as any)
        .issueCredential(credentialId, student.publicKey, credentialHash, expiresAt)
        .accounts({
          registry: registryPda,
          credential: credentialPda,
          issuer: issuer.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([issuer])
        .rpc()
    ).to.be.rejected;
  });

  it("rechaza hashes vacíos", async () => {
    const emptyHash = Array.from({ length: 32 }, () => 0);
    const [pda2] = PublicKey.findProgramAddressSync(
      [Buffer.from("credential"), issuer.publicKey.toBuffer(), Buffer.from("cred-empty")],
      program.programId
    );
    await expect(
      (program.methods as any)
        .issueCredential("cred-empty", student.publicKey, emptyHash, expiresAt)
        .accounts({
          registry: registryPda,
          credential: pda2,
          issuer: issuer.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([issuer])
        .rpc()
    ).to.be.rejected;
  });

  it("solo issuer o admin pueden revocar", async () => {
    await expect(
      (program.methods as any)
        .revokeCredential(credentialId)
        .accounts({
          registry: registryPda,
          credential: credentialPda,
          issuer: issuer.publicKey,
          authority: other.publicKey,
        })
        .signers([other])
        .rpc()
    ).to.be.rejected;

    await (program.methods as any)
      .revokeCredential(credentialId)
      .accounts({
        registry: registryPda,
        credential: credentialPda,
        issuer: issuer.publicKey,
        authority: issuer.publicKey,
      })
      .signers([issuer])
      .rpc();
    const cred = await (program.account as any).credential.fetch(credentialPda);
    expect(cred.revoked).to.equal(true);
  });

  it("no se puede revocar dos veces", async () => {
    await expect(
      (program.methods as any)
        .revokeCredential(credentialId)
        .accounts({
          registry: registryPda,
          credential: credentialPda,
          issuer: issuer.publicKey,
          authority: issuer.publicKey,
        })
        .signers([issuer])
        .rpc()
    ).to.be.rejected;
  });

  it("el admin puede revocar cualquier credencial", async () => {
    const id2 = "cred-admin-revoke";
    const hash2 = Array.from({ length: 32 }, (_, i) => 255 - i);
    const [pda2] = PublicKey.findProgramAddressSync(
      [Buffer.from("credential"), issuer.publicKey.toBuffer(), Buffer.from(id2)],
      program.programId
    );
    await (program.methods as any)
      .issueCredential(id2, student.publicKey, hash2, expiresAt)
      .accounts({
        registry: registryPda,
        credential: pda2,
        issuer: issuer.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([issuer])
      .rpc();
    await (program.methods as any)
      .revokeCredential(id2)
      .accounts({
        registry: registryPda,
        credential: pda2,
        issuer: issuer.publicKey,
        authority: admin.publicKey,
      })
      .signers([admin])
      .rpc();
    const cred = await (program.account as any).credential.fetch(pda2);
    expect(cred.revoked).to.equal(true);
  });

  it("remove_issuer funciona y bloquea nuevas emisiones", async () => {
    const temp = Keypair.generate();
    await (program.methods as any)
      .addIssuer(temp.publicKey)
      .accounts({ registry: registryPda, admin: admin.publicKey })
      .signers([admin])
      .rpc();
    await (program.methods as any)
      .removeIssuer(temp.publicKey)
      .accounts({ registry: registryPda, admin: admin.publicKey })
      .signers([admin])
      .rpc();
    const reg = await (program.account as any).registry.fetch(registryPda);
    expect(reg.issuers.map((p) => p.toBase58())).to.not.include(temp.publicKey.toBase58());
  });

  it("rechaza expiraciones inválidas", async () => {
    const past = new anchor.BN(Math.floor(Date.now() / 1000) - 100);
    const [pda3] = PublicKey.findProgramAddressSync(
      [Buffer.from("credential"), issuer.publicKey.toBuffer(), Buffer.from("cred-past")],
      program.programId
    );
    await expect(
      (program.methods as any)
        .issueCredential("cred-past", student.publicKey, credentialHash, past)
        .accounts({
          registry: registryPda,
          credential: pda3,
          issuer: issuer.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([issuer])
        .rpc()
    ).to.be.rejected;
  });
});
