/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/proofpass_registry.json`.
 */
export type ProofpassRegistry = {
  "address": "HiQU2aecj76H3DwuZgKda3A8bFwkcdxGXcVogRsUnhwV",
  "metadata": {
    "name": "proofpassRegistry",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "UNIKARD on-chain credential registry for Solana Devnet"
  },
  "instructions": [
    {
      "name": "addIssuer",
      "docs": [
        "Adds an issuer wallet authorized to issue credentials. Admin only."
      ],
      "discriminator": [
        252,
        97,
        3,
        221,
        65,
        162,
        177,
        32
      ],
      "accounts": [
        {
          "name": "registry",
          "writable": true
        },
        {
          "name": "admin",
          "signer": true,
          "relations": [
            "registry"
          ]
        }
      ],
      "args": [
        {
          "name": "issuer",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "initializeRegistry",
      "docs": [
        "Initializes the registry and defines the admin authority.",
        "Can only be called once (the PDA is created with `init`)."
      ],
      "discriminator": [
        189,
        181,
        20,
        17,
        174,
        57,
        249,
        59
      ],
      "accounts": [
        {
          "name": "registry",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  101,
                  103,
                  105,
                  115,
                  116,
                  114,
                  121
                ]
              }
            ]
          }
        },
        {
          "name": "admin",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "issueCredential",
      "docs": [
        "Issues a credential: stores only the SHA-256 hash and public keys.",
        "The credential content stays off-chain in Supabase."
      ],
      "discriminator": [
        255,
        193,
        171,
        224,
        68,
        171,
        194,
        87
      ],
      "accounts": [
        {
          "name": "registry",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  101,
                  103,
                  105,
                  115,
                  116,
                  114,
                  121
                ]
              }
            ]
          }
        },
        {
          "name": "credential",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  114,
                  101,
                  100,
                  101,
                  110,
                  116,
                  105,
                  97,
                  108
                ]
              },
              {
                "kind": "account",
                "path": "issuer"
              },
              {
                "kind": "arg",
                "path": "credentialId"
              }
            ]
          }
        },
        {
          "name": "issuer",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "credentialId",
          "type": "string"
        },
        {
          "name": "student",
          "type": "pubkey"
        },
        {
          "name": "credentialHash",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        },
        {
          "name": "expiresAt",
          "type": "i64"
        }
      ]
    },
    {
      "name": "removeIssuer",
      "docs": [
        "Removes an issuer wallet. Admin only."
      ],
      "discriminator": [
        0,
        75,
        88,
        225,
        4,
        159,
        167,
        119
      ],
      "accounts": [
        {
          "name": "registry",
          "writable": true
        },
        {
          "name": "admin",
          "signer": true,
          "relations": [
            "registry"
          ]
        }
      ],
      "args": [
        {
          "name": "issuer",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "revokeCredential",
      "docs": [
        "Revokes a credential. Only the issuing wallet or the admin can revoke."
      ],
      "discriminator": [
        38,
        123,
        95,
        95,
        223,
        158,
        169,
        87
      ],
      "accounts": [
        {
          "name": "registry",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  101,
                  103,
                  105,
                  115,
                  116,
                  114,
                  121
                ]
              }
            ]
          }
        },
        {
          "name": "credential",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  114,
                  101,
                  100,
                  101,
                  110,
                  116,
                  105,
                  97,
                  108
                ]
              },
              {
                "kind": "account",
                "path": "issuer"
              },
              {
                "kind": "arg",
                "path": "credentialId"
              }
            ]
          }
        },
        {
          "name": "issuer"
        },
        {
          "name": "authority",
          "signer": true
        }
      ],
      "args": [
        {
          "name": "credentialId",
          "type": "string"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "credential",
      "discriminator": [
        145,
        44,
        68,
        220,
        67,
        46,
        100,
        135
      ]
    },
    {
      "name": "registry",
      "discriminator": [
        47,
        174,
        110,
        246,
        184,
        182,
        252,
        218
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "unauthorizedIssuer",
      "msg": "Wallet is not an authorized issuer"
    },
    {
      "code": 6001,
      "name": "unauthorizedAdmin",
      "msg": "Only the admin can manage issuers"
    },
    {
      "code": 6002,
      "name": "unauthorizedRevoker",
      "msg": "Only the issuer or admin can revoke a credential"
    },
    {
      "code": 6003,
      "name": "issuerExists",
      "msg": "Issuer already exists in the registry"
    },
    {
      "code": 6004,
      "name": "issuerNotFound",
      "msg": "Issuer not found in the registry"
    },
    {
      "code": 6005,
      "name": "tooManyIssuers",
      "msg": "Maximum number of issuers reached"
    },
    {
      "code": 6006,
      "name": "alreadyRevoked",
      "msg": "Credential is already revoked"
    },
    {
      "code": 6007,
      "name": "invalidExpiration",
      "msg": "Expiration must be in the future"
    },
    {
      "code": 6008,
      "name": "invalidCredentialId",
      "msg": "Invalid credential id"
    },
    {
      "code": 6009,
      "name": "issuerMismatch",
      "msg": "Issuer does not match the credential"
    }
  ],
  "types": [
    {
      "name": "credential",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "issuer",
            "type": "pubkey"
          },
          {
            "name": "student",
            "type": "pubkey"
          },
          {
            "name": "credentialHash",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "issuedAt",
            "type": "i64"
          },
          {
            "name": "expiresAt",
            "type": "i64"
          },
          {
            "name": "revoked",
            "type": "bool"
          }
        ]
      }
    },
    {
      "name": "registry",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "admin",
            "type": "pubkey"
          },
          {
            "name": "issuers",
            "type": {
              "vec": "pubkey"
            }
          }
        ]
      }
    }
  ]
};
