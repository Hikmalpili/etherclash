
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { getAddress } from "viem";

describe("Card Fusion", async function () {

  const { viem } = await network.create();

  const [admin, player1, player2] =
    await viem.getWalletClients();

  const metadataURI = "ipfs://example/card.json";
  const evolvedURI = "ipfs://example/evolved.json";
  const fusionURI = "ipfs://example/storm-dragon.json";

  // ========================================
  // HELPER FUNCTIONS
  // ========================================

  async function deployNFT() {
    return await viem.deployContract("EtherClashNFT");
  }

  async function setupFusion() {
    const nft = await deployNFT();

    // Register Storm Dragon
    await nft.write.registerCardType([13n]);

    // Fire Dragon + Thunder Wolf
    await nft.write.registerFusionRecipe([
      1n, 7n, 13n
    ]);

    // Configure fusion metadata
    await nft.write.setFusionMetadataURI([
      13n, fusionURI
    ]);

    return nft;
  }

  async function prepareCards() {
    const nft = await setupFusion();

    await nft.write.mintCard([
      player1.account.address,
      1n,
      metadataURI
    ]);

    await nft.write.mintCard([
      player1.account.address,
      7n,
      metadataURI
    ]);

    await nft.write.evolveCard([
      1n,
      player1.account.address,
      evolvedURI
    ]);

    await nft.write.evolveCard([
      2n,
      player1.account.address,
      evolvedURI
    ]);

    return nft;
  }

  // ========================================
  // FUSION RECIPE TESTING
  // ========================================

  // TEST 1
  it("Should register a fusion recipe", async function () {
    const nft = await setupFusion();

    assert.equal(
      await nft.read.fusionRecipes([1n, 7n]),
      13n
    );
  });

  // TEST 2
  it("Should support reverse fusion recipe order", async function () {
    const nft = await setupFusion();

    assert.equal(
      await nft.read.fusionRecipes([7n, 1n]),
      13n
    );
  });

  // TEST 3
  it("Should reject duplicate fusion recipes", async function () {
    const nft = await setupFusion();

    await assert.rejects(
      nft.write.registerFusionRecipe([
        7n, 1n, 13n
      ]),
      /Fusion recipe already registered/
    );
  });

  // TEST 4
  it("Should reject unauthorized recipe registration", async function () {
    const nft = await deployNFT();

    await assert.rejects(
      nft.write.registerFusionRecipe(
        [1n, 7n, 8n],
        { account: player1.account }
      ),
      /OwnableUnauthorizedAccount/
    );
  });

  // TEST 5
  it("Should reject unregistered first card type", async function () {
    const nft = await deployNFT();

    await assert.rejects(
      nft.write.registerFusionRecipe([
        999n, 7n, 8n
      ]),
      /First card type not registered/
    );
  });

  // TEST 6
  it("Should reject unregistered second card type", async function () {
    const nft = await deployNFT();

    await assert.rejects(
      nft.write.registerFusionRecipe([
        1n, 999n, 8n
      ]),
      /Second card type not registered/
    );
  });

  // TEST 7
  it("Should reject unregistered result card type", async function () {
    const nft = await deployNFT();

    await assert.rejects(
      nft.write.registerFusionRecipe([
        1n, 7n, 999n
      ]),
      /Result card type not registered/
    );
  });

  // ========================================
  // FUSION METADATA TESTING
  // ========================================

  // TEST 8
  it("Should configure fusion metadata", async function () {
    const nft = await setupFusion();

    assert.equal(
      await nft.read.fusionMetadataURIs([13n]),
      fusionURI
    );
  });

  // TEST 9
  it("Should reject unauthorized metadata configuration", async function () {
    const nft = await setupFusion();

    await assert.rejects(
      nft.write.setFusionMetadataURI(
        [13n, fusionURI],
        { account: player1.account }
      ),
      /OwnableUnauthorizedAccount/
    );
  });

  // TEST 10
  it("Should reject empty fusion metadata", async function () {
    const nft = await setupFusion();

    await assert.rejects(
      nft.write.setFusionMetadataURI([13n, ""]),
      /Invalid metadata URI/
    );
  });

  // ========================================
  // SUCCESSFUL FUSION TESTING
  // ========================================

  // TEST 11
  it("Should successfully fuse two cards", async function () {
    const nft = await prepareCards();

    await nft.write.fuseCards(
      [1n, 2n],
      { account: player1.account }
    );

    const card = await nft.read.getCard([3n]);

    assert.equal(card.cardTypeId, 13n);
    assert.equal(card.evolutionStage, 0);
  });

  // TEST 12
  it("Should burn both original NFTs", async function () {
    const nft = await prepareCards();

    await nft.write.fuseCards(
      [1n, 2n],
      { account: player1.account }
    );

    await assert.rejects(
      nft.read.ownerOf([1n]),
      /ERC721NonexistentToken/
    );

    await assert.rejects(
      nft.read.ownerOf([2n]),
      /ERC721NonexistentToken/
    );

    await assert.rejects(
      nft.read.getCard([1n]),
      /Card does not exist/
    );

    await assert.rejects(
      nft.read.getCard([2n]),
      /Card does not exist/
    );
  });

  // TEST 13
  it("Should assign fused NFT to player", async function () {
    const nft = await prepareCards();

    await nft.write.fuseCards(
      [1n, 2n],
      { account: player1.account }
    );

    assert.equal(
      getAddress(await nft.read.ownerOf([3n])),
      getAddress(player1.account.address)
    );
  });

  // TEST 14
  it("Should reduce player NFT balance from two to one", async function () {
    const nft = await prepareCards();

    assert.equal(
      await nft.read.balanceOf([
        player1.account.address
      ]),
      2n
    );

    await nft.write.fuseCards(
      [1n, 2n],
      { account: player1.account }
    );

    assert.equal(
      await nft.read.balanceOf([
        player1.account.address
      ]),
      1n
    );
  });

  // TEST 15
  it("Should assign correct metadata to fused NFT", async function () {
    const nft = await prepareCards();

    await nft.write.fuseCards(
      [1n, 2n],
      { account: player1.account }
    );

    assert.equal(
      await nft.read.tokenURI([3n]),
      fusionURI
    );
  });

  // TEST 16
  it("Should generate a new unique token ID", async function () {
    const nft = await prepareCards();

    await nft.write.fuseCards(
      [1n, 2n],
      { account: player1.account }
    );

    assert.equal(
      await nft.read.nextTokenId(),
      4n
    );
  });

  // TEST 17
  it("Should fuse cards in reverse order", async function () {
    const nft = await prepareCards();

    await nft.write.fuseCards(
      [2n, 1n],
      { account: player1.account }
    );

    const card = await nft.read.getCard([3n]);

    assert.equal(card.cardTypeId, 13n);
  });

  // ========================================
  // FUSION SECURITY AND VALIDATION
  // ========================================

  // TEST 18
  it("Should reject fusion of the same token", async function () {
    const nft = await prepareCards();

    await assert.rejects(
      nft.write.fuseCards(
        [1n, 1n],
        { account: player1.account }
      ),
      /Cannot fuse same token/
    );
  });

  // TEST 19
  it("Should reject fusion by another player", async function () {
    const nft = await prepareCards();

    await assert.rejects(
      nft.write.fuseCards(
        [1n, 2n],
        { account: player2.account }
      ),
      /Not owner of first card/
    );
  });

  // TEST 20
  it("Should reject fusion using another player's second card", async function () {
    const nft = await prepareCards();

    await nft.write.transferFrom(
      [
        player1.account.address,
        player2.account.address,
        2n
      ],
      { account: player1.account }
    );

    await assert.rejects(
      nft.write.fuseCards(
        [1n, 2n],
        { account: player1.account }
      ),
      /Not owner of second card/
    );
  });

  // TEST 21
  it("Should reject fusion when first card evolution is too low", async function () {
    const nft = await setupFusion();

    await nft.write.mintCard([
      player1.account.address, 1n, metadataURI
    ]);

    await nft.write.mintCard([
      player1.account.address, 7n, metadataURI
    ]);

    await assert.rejects(
      nft.write.fuseCards(
        [1n, 2n],
        { account: player1.account }
      ),
      /First card evolution too low/
    );
  });

  // TEST 22
  it("Should reject fusion when second card evolution is too low", async function () {
    const nft = await setupFusion();

    await nft.write.mintCard([
      player1.account.address, 1n, metadataURI
    ]);

    await nft.write.mintCard([
      player1.account.address, 7n, metadataURI
    ]);

    await nft.write.evolveCard([
      1n,
      player1.account.address,
      evolvedURI
    ]);

    await assert.rejects(
      nft.write.fuseCards(
        [1n, 2n],
        { account: player1.account }
      ),
      /Second card evolution too low/
    );
  });

  // TEST 23
  it("Should reject invalid fusion combinations", async function () {
    const nft = await setupFusion();

    await nft.write.mintCard([
      player1.account.address, 1n, metadataURI
    ]);

    await nft.write.mintCard([
      player1.account.address, 3n, metadataURI
    ]);

    await nft.write.evolveCard([
      1n,
      player1.account.address,
      evolvedURI
    ]);

    await nft.write.evolveCard([
      2n,
      player1.account.address,
      evolvedURI
    ]);

    await assert.rejects(
      nft.write.fuseCards(
        [1n, 2n],
        { account: player1.account }
      ),
      /Invalid fusion recipe/
    );
  });

  // TEST 24
  it("Should reject fusion without configured metadata", async function () {
    const nft = await deployNFT();

    await nft.write.registerCardType([13n]);

    await nft.write.registerFusionRecipe([
      1n, 7n, 13n
    ]);

    await nft.write.mintCard([
      player1.account.address, 1n, metadataURI
    ]);

    await nft.write.mintCard([
      player1.account.address, 7n, metadataURI
    ]);

    await nft.write.evolveCard([
      1n,
      player1.account.address,
      evolvedURI
    ]);

    await nft.write.evolveCard([
      2n,
      player1.account.address,
      evolvedURI
    ]);

    await assert.rejects(
      nft.write.fuseCards(
        [1n, 2n],
        { account: player1.account }
      ),
      /Fusion metadata not configured/
    );

    // Original NFTs must remain intact
    assert.equal(
      await nft.read.balanceOf([
        player1.account.address
      ]),
      2n
    );

    assert.equal(
      getAddress(await nft.read.ownerOf([1n])),
      getAddress(player1.account.address)
    );

    assert.equal(
      getAddress(await nft.read.ownerOf([2n])),
      getAddress(player1.account.address)
    );

    assert.equal(
      await nft.read.nextTokenId(),
      3n
    );
  });

  // TEST 25
  it("Should prevent reuse of burned NFTs", async function () {
    const nft = await prepareCards();

    await nft.write.fuseCards(
      [1n, 2n],
      { account: player1.account }
    );

    await assert.rejects(
      nft.write.fuseCards(
        [1n, 2n],
        { account: player1.account }
      ),
      /Not owner of first card/
    );
  });

});
