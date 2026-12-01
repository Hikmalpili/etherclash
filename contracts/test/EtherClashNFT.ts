
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { getAddress } from "viem";

describe("EtherClashNFT", async function () {

  const { viem } = await network.create();

  const [admin, player1, player2] =
    await viem.getWalletClients();

  const metadataURI =
    "ipfs://example/fire-dragon.json";

  async function deployNFT() {
    return await viem.deployContract(
      "EtherClashNFT"
    );
  }

  // TEST 1 - NFT Name and Symbol
  it("Should have correct name and symbol", async function () {

    const nft = await deployNFT();

    assert.equal(
      await nft.read.name(),
      "EtherClash Cards"
    );

    assert.equal(
      await nft.read.symbol(),
      "ECLASH"
    );
  });

  // TEST 2 - Contract Ownership
  it("Should assign deployer as contract owner", async function () {

    const nft = await deployNFT();

    assert.equal(
      getAddress(await nft.read.owner()),
      getAddress(admin.account.address)
    );
  });

  // TEST 3 - Card Minting
  it("Should mint a new NFT card", async function () {

    const nft = await deployNFT();

    await nft.write.mintCard([
      player1.account.address,
      1n,
      metadataURI
    ]);

    assert.equal(
      await nft.read.balanceOf([
        player1.account.address
      ]),
      1n
    );
  });

  // TEST 4 - NFT Ownership
  it("Should assign NFT ownership to player", async function () {

    const nft = await deployNFT();

    await nft.write.mintCard([
      player1.account.address,
      1n,
      metadataURI
    ]);

    assert.equal(
      getAddress(await nft.read.ownerOf([1n])),
      getAddress(player1.account.address)
    );
  });

  // TEST 5 - Card Data
  it("Should store correct card data", async function () {

    const nft = await deployNFT();

    await nft.write.mintCard([
      player1.account.address,
      1n,
      metadataURI
    ]);

    const card = await nft.read.getCard([1n]);

    assert.equal(card.cardTypeId, 1n);
    assert.equal(card.evolutionStage, 0);
  });

  // TEST 6 - Token URI
  it("Should store correct metadata URI", async function () {

    const nft = await deployNFT();

    await nft.write.mintCard([
      player1.account.address,
      1n,
      metadataURI
    ]);

    assert.equal(
      await nft.read.tokenURI([1n]),
      metadataURI
    );
  });

  // TEST 7 - Unauthorized Minting
  it("Should reject unauthorized minting", async function () {

    const nft = await deployNFT();

    await assert.rejects(
      nft.write.mintCard(
        [
          player1.account.address,
          1n,
          metadataURI
        ],
        {
          account: player1.account
        }
      ),
      /OwnableUnauthorizedAccount/
    );
  });

  // TEST 8 - Invalid Card Type
  it("Should reject invalid card type", async function () {

    const nft = await deployNFT();

    await assert.rejects(
      nft.write.mintCard([
        player1.account.address,
        0n,
        metadataURI
      ]),
      /Invalid card type/
    );
  });

  // TEST 9 - Unique Token ID
  it("Should generate unique token IDs", async function () {

    const nft = await deployNFT();

    await nft.write.mintCard([
      player1.account.address,
      1n,
      metadataURI
    ]);

    await nft.write.mintCard([
      player2.account.address,
      1n,
      metadataURI
    ]);

    assert.equal(
      getAddress(await nft.read.ownerOf([1n])),
      getAddress(player1.account.address)
    );

    assert.equal(
      getAddress(await nft.read.ownerOf([2n])),
      getAddress(player2.account.address)
    );

    assert.equal(
      await nft.read.nextTokenId(),
      3n
    );
  });

  // TEST 10 - NFT Transfer
  it("Should transfer NFT ownership", async function () {

    const nft = await deployNFT();

    await nft.write.mintCard([
      player1.account.address,
      1n,
      metadataURI
    ]);

    await nft.write.transferFrom(
      [
        player1.account.address,
        player2.account.address,
        1n
      ],
      {
        account: player1.account
      }
    );

    assert.equal(
      getAddress(await nft.read.ownerOf([1n])),
      getAddress(player2.account.address)
    );

    assert.equal(
      await nft.read.balanceOf([
        player1.account.address
      ]),
      0n
    );

    assert.equal(
      await nft.read.balanceOf([
        player2.account.address
      ]),
      1n
    );
  });

  // TEST 11 - Invalid Token ID
  it("Should reject nonexistent cards", async function () {

    const nft = await deployNFT();

    await assert.rejects(
      nft.read.getCard([999n]),
      /Card does not exist/
    );
  });

// TEST 12 - Initial Card Types
it("Should register all 12 initial card types", async function () {
  const nft = await deployNFT();

  for (let i = 1n; i <= 12n; i++) {
    assert.equal(
      await nft.read.registeredCardTypes([i]),
      true
    );
  }
});

// TEST 13 - Register New Card Type
it("Should register a new card type", async function () {
  const nft = await deployNFT();

  await nft.write.registerCardType([13n]);

  assert.equal(
    await nft.read.registeredCardTypes([13n]),
    true
  );
});

// TEST 14 - Duplicate Registration
it("Should reject duplicate card types", async function () {
  const nft = await deployNFT();

  await assert.rejects(
    nft.write.registerCardType([1n]),
    /Card type already registered/
  );
});

// TEST 15 - Unauthorized Registration
it("Should reject unauthorized registration", async function () {
  const nft = await deployNFT();

  await assert.rejects(
    nft.write.registerCardType(
      [13n],
      { account: player1.account }
    ),
    /OwnableUnauthorizedAccount/
  );
});

// TEST 16 - Unregistered Card Minting
it("Should reject unregistered card minting", async function () {
  const nft = await deployNFT();

  await assert.rejects(
    nft.write.mintCard([
      player1.account.address,
      9999n,
      metadataURI
    ]),
    /Card type not registered/
  );
});

// TEST 17 - Mint Newly Registered Card
it("Should mint a newly registered card type", async function () {
  const nft = await deployNFT();

  await nft.write.registerCardType([13n]);

  await nft.write.mintCard([
    player1.account.address,
    13n,
    metadataURI
  ]);

  const card = await nft.read.getCard([1n]);

  assert.equal(card.cardTypeId, 13n);
});

// TEST 18 - First Evolution
it("Should evolve card from stage 0 to stage 1", async function () {
  const nft = await deployNFT();

  await nft.write.mintCard([
    player1.account.address,
    1n,
    metadataURI
  ]);

  await nft.write.evolveCard([
    1n,
    player1.account.address,
    "ipfs://example/stage1.json"
  ]);

  const card = await nft.read.getCard([1n]);

  assert.equal(card.evolutionStage, 1);
});

// TEST 19 - Second Evolution
it("Should evolve card from stage 1 to stage 2", async function () {
  const nft = await deployNFT();

  await nft.write.mintCard([
    player1.account.address,
    1n,
    metadataURI
  ]);

  await nft.write.evolveCard([
    1n,
    player1.account.address,
    "ipfs://example/stage1.json"
  ]);

  await nft.write.evolveCard([
    1n,
    player1.account.address,
    "ipfs://example/stage2.json"
  ]);

  const card = await nft.read.getCard([1n]);

  assert.equal(card.evolutionStage, 2);
});

// TEST 20 - Maximum Evolution
it("Should reject evolution beyond maximum stage", async function () {
  const nft = await deployNFT();

  await nft.write.mintCard([
    player1.account.address,
    1n,
    metadataURI
  ]);

  await nft.write.evolveCard([
    1n,
    player1.account.address,
    "ipfs://example/stage1.json"
  ]);

  await nft.write.evolveCard([
    1n,
    player1.account.address,
    "ipfs://example/stage2.json"
  ]);

  await assert.rejects(
    nft.write.evolveCard([
      1n,
      player1.account.address,
      "ipfs://example/stage3.json"
    ]),
    /Maximum evolution reached/
  );
});

// TEST 21 - Preserve NFT Identity
it("Should preserve token ID and ownership after evolution", async function () {
  const nft = await deployNFT();

  await nft.write.mintCard([
    player1.account.address,
    1n,
    metadataURI
  ]);

  await nft.write.evolveCard([
    1n,
    player1.account.address,
    "ipfs://example/stage1.json"
  ]);

  assert.equal(
    getAddress(await nft.read.ownerOf([1n])),
    getAddress(player1.account.address)
  );

  assert.equal(
    await nft.read.nextTokenId(),
    2n
  );

  assert.equal(
    await nft.read.balanceOf([
      player1.account.address
    ]),
    1n
  );

  const card = await nft.read.getCard([1n]);

  assert.equal(card.cardTypeId, 1n);
});

// TEST 22 - Metadata Update
it("Should update metadata after evolution", async function () {
  const nft = await deployNFT();

  await nft.write.mintCard([
    player1.account.address,
    1n,
    metadataURI
  ]);

  const evolvedURI =
    "ipfs://example/stage1.json";

  await nft.write.evolveCard([
    1n,
    player1.account.address,
    evolvedURI
  ]);

  assert.equal(
    await nft.read.tokenURI([1n]),
    evolvedURI
  );
});

// TEST 23 - Unauthorized Evolution
it("Should reject unauthorized evolution", async function () {
  const nft = await deployNFT();

  await nft.write.mintCard([
    player1.account.address,
    1n,
    metadataURI
  ]);

  await assert.rejects(
    nft.write.evolveCard(
      [
        1n,
        player1.account.address,
        "ipfs://example/stage1.json"
      ],
      {
        account: player1.account
      }
    ),
    /OwnableUnauthorizedAccount/
  );
});

// TEST 24 - Nonexistent NFT
it("Should reject evolution of nonexistent card", async function () {
  const nft = await deployNFT();

  await assert.rejects(
    nft.write.evolveCard([
      999n,
      player1.account.address,
      "ipfs://example/stage1.json"
    ]),
    /Card does not exist/
  );
});

// TEST 25 - Ownership Changed
it("Should reject evolution if ownership changed", async function () {
  const nft = await deployNFT();

  await nft.write.mintCard([
    player1.account.address,
    1n,
    metadataURI
  ]);

  await nft.write.transferFrom(
    [
      player1.account.address,
      player2.account.address,
      1n
    ],
    {
      account: player1.account
    }
  );

  await assert.rejects(
    nft.write.evolveCard([
      1n,
      player1.account.address,
      "ipfs://example/stage1.json"
    ]),
    /Card ownership changed/
  );
});

// TEST 26 - Empty Metadata
it("Should reject empty evolution metadata", async function () {
  const nft = await deployNFT();

  await nft.write.mintCard([
    player1.account.address,
    1n,
    metadataURI
  ]);

  await assert.rejects(
    nft.write.evolveCard([
      1n,
      player1.account.address,
      ""
    ]),
    /Invalid metadata URI/
  );
});

});
