
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { getAddress, toFunctionSelector, zeroAddress } from "viem";

describe("EtherClashNFT Security", async function () {

    const { viem } = await network.create();

    const [admin, player1] =
        await viem.getWalletClients();

    const metadataURI =
        "ipfs://example/fire-dragon.json";

    const evolvedURI =
        "ipfs://example/evolved-card.json";

    const fusionURI =
        "ipfs://example/storm-dragon.json";

    // ========================================
    // HELPER FUNCTIONS
    // ========================================

    async function deployNFT() {
        return await viem.deployContract(
            "EtherClashNFT"
        );
    }

    async function setupFusion() {

        const nft = await deployNFT();

        await nft.write.registerCardType([13n]);

        await nft.write.registerFusionRecipe([
            1n,
            7n,
            13n
        ]);

        await nft.write.setFusionMetadataURI([
            13n,
            fusionURI
        ]);

        return nft;
    }

    async function setupReceiver(cardCount = 2) {

        const nft = await setupFusion();

        const receiver = await viem.deployContract(
            "MockNFTReceiver",
            [nft.address]
        );

        for (let i = 0; i < cardCount; i++) {

            const cardType =
                i % 2 === 0 ? 1n : 7n;

            const tokenId = BigInt(i + 1);

            await nft.write.mintCard([
                receiver.address,
                cardType,
                metadataURI
            ]);

            await nft.write.evolveCard([
                tokenId,
                receiver.address,
                evolvedURI
            ]);
        }

        return { nft, receiver };
    }

    // ========================================
    // TEST 1: EMPTY MINT METADATA
    // ========================================

    it("Should reject minting with empty metadata", async function () {

        const nft = await deployNFT();

        await assert.rejects(
            nft.write.mintCard([
                player1.account.address,
                1n,
                ""
            ]),
            /Invalid metadata URI/
        );

        assert.equal(
            await nft.read.nextTokenId(),
            1n
        );

        assert.equal(
            await nft.read.balanceOf([
                player1.account.address
            ]),
            0n
        );
    });

    // ========================================
    // TEST 2: ZERO ADDRESS
    // ========================================

    it("Should reject minting to zero address", async function () {

        const nft = await deployNFT();

        await assert.rejects(
            nft.write.mintCard([
                zeroAddress,
                1n,
                metadataURI
            ]),
            /ERC721InvalidReceiver/
        );

        assert.equal(
            await nft.read.nextTokenId(),
            1n
        );
    });

    // ========================================
    // TEST 3: INVALID NFT RECEIVER
    // ========================================

    it("Should reject incompatible NFT receiver", async function () {

        const nft = await deployNFT();

        const invalidReceiver =
            await viem.deployContract(
                "InvalidNFTReceiver"
            );

        await assert.rejects(
            nft.write.mintCard([
                invalidReceiver.address,
                1n,
                metadataURI
            ]),
            /ERC721InvalidReceiver/
        );

        assert.equal(
            await nft.read.nextTokenId(),
            1n
        );

        assert.equal(
            await nft.read.balanceOf([
                invalidReceiver.address
            ]),
            0n
        );
    });

    // ========================================
    // TEST 4: METADATA DURING MINT CALLBACK
    // ========================================

    it("Should expose metadata during mint callback", async function () {

        const nft = await deployNFT();

        const receiver = await viem.deployContract(
            "MockNFTReceiver",
            [nft.address]
        );

        await nft.write.mintCard([
            receiver.address,
            1n,
            metadataURI
        ]);

        assert.equal(
            await receiver.read.observedMetadata(),
            metadataURI
        );
    });

    // ========================================
    // TEST 5: METADATA DURING FUSION CALLBACK
    // ========================================

    it("Should expose metadata during fusion callback", async function () {

        const { nft, receiver } =
            await setupReceiver();

        await receiver.write.executeFusion([
            1n,
            2n
        ]);

        assert.equal(
            await receiver.read.observedMetadata(),
            fusionURI
        );

        assert.equal(
            await nft.read.tokenURI([3n]),
            fusionURI
        );
    });

    // ========================================
    // TEST 6: REENTRANCY PROTECTION
    // ========================================

    it("Should block nested fusion through reentrancy guard", async function () {

        const { nft, receiver } =
            await setupReceiver(4);

        // Tokens 1 and 2: original fusion
        // Tokens 3 and 4: nested fusion attempt

        await receiver.write.configureReentry([
            true,
            3n,
            4n
        ]);

        await receiver.write.executeFusion([
            1n,
            2n
        ]);

        assert.equal(
            await receiver.read.reentryBlocked(),
            true
        );

        const expectedSelector =
            toFunctionSelector(
                "ReentrancyGuardReentrantCall()"
            );

        assert.equal(
            await receiver.read.reentryError(),
            expectedSelector
        );

        // Original fusion succeeded

        assert.equal(
            getAddress(
                await nft.read.ownerOf([5n])
            ),
            getAddress(receiver.address)
        );

        // Nested fusion did not burn tokens

        assert.equal(
            getAddress(
                await nft.read.ownerOf([3n])
            ),
            getAddress(receiver.address)
        );

        assert.equal(
            getAddress(
                await nft.read.ownerOf([4n])
            ),
            getAddress(receiver.address)
        );

        assert.equal(
            await nft.read.balanceOf([
                receiver.address
            ]),
            3n
        );

        assert.equal(
            await nft.read.nextTokenId(),
            6n
        );
    });

    // ========================================
    // TEST 7: FUSION TRANSACTION ROLLBACK
    // ========================================

    it("Should restore original NFTs when fusion receiver rejects mint", async function () {

        const { nft, receiver } =
            await setupReceiver();

        const cardABefore =
            await nft.read.getCard([1n]);

        const cardBBefore =
            await nft.read.getCard([2n]);

        const uriABefore =
            await nft.read.tokenURI([1n]);

        const uriBBefore =
            await nft.read.tokenURI([2n]);

        await receiver.write.setRejectNFT([true]);

        await assert.rejects(
            receiver.write.executeFusion([
                1n,
                2n
            ]),
            /Receiver rejected NFT/
        );

        // Original ownership must be restored

        assert.equal(
            getAddress(
                await nft.read.ownerOf([1n])
            ),
            getAddress(receiver.address)
        );

        assert.equal(
            getAddress(
                await nft.read.ownerOf([2n])
            ),
            getAddress(receiver.address)
        );

        // Original card data must be restored

        assert.deepEqual(
            await nft.read.getCard([1n]),
            cardABefore
        );

        assert.deepEqual(
            await nft.read.getCard([2n]),
            cardBBefore
        );

        // Original metadata must be restored

        assert.equal(
            await nft.read.tokenURI([1n]),
            uriABefore
        );

        assert.equal(
            await nft.read.tokenURI([2n]),
            uriBBefore
        );

        // Balance and token counter unchanged

        assert.equal(
            await nft.read.balanceOf([
                receiver.address
            ]),
            2n
        );

        assert.equal(
            await nft.read.nextTokenId(),
            3n
        );

        await assert.rejects(
            nft.read.ownerOf([3n]),
            /ERC721NonexistentToken/
        );

        // Fusion can succeed after receiver accepts

        await receiver.write.setRejectNFT([false]);

        await receiver.write.executeFusion([
            1n,
            2n
        ]);

        assert.equal(
            await nft.read.balanceOf([
                receiver.address
            ]),
            1n
        );

        assert.equal(
            getAddress(
                await nft.read.ownerOf([3n])
            ),
            getAddress(receiver.address)
        );
    });

    // ========================================
    // TEST 8: BURN DATA CLEANUP
    // ========================================

    it("Should clear burned card data after fusion", async function () {

        const { nft, receiver } =
            await setupReceiver();

        await receiver.write.executeFusion([
            1n,
            2n
        ]);

        const burnedCardA =
            await nft.read.cards([1n]);

        const burnedCardB =
            await nft.read.cards([2n]);

        assert.deepEqual(
            burnedCardA,
            [0n, 0]
        );

        assert.deepEqual(
            burnedCardB,
            [0n, 0]
        );

        await assert.rejects(
            nft.read.tokenURI([1n]),
            /ERC721NonexistentToken/
        );

        await assert.rejects(
            nft.read.tokenURI([2n]),
            /ERC721NonexistentToken/
        );
    });

    // ========================================
    // TEST 9: SECOND FUSION RECIPE
    // ========================================

    it("Should successfully execute second fusion recipe", async function () {

        const nft = await deployNFT();

        const secondFusionURI =
            "ipfs://example/abyss-guardian.json";

        // Register Abyss Guardian

        await nft.write.registerCardType([14n]);

        // Aqua Guardian + Forest Golem

        await nft.write.registerFusionRecipe([
            3n,
            5n,
            14n
        ]);

        await nft.write.setFusionMetadataURI([
            14n,
            secondFusionURI
        ]);

        await nft.write.mintCard([
            player1.account.address,
            3n,
            metadataURI
        ]);

        await nft.write.mintCard([
            player1.account.address,
            5n,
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

        await nft.write.fuseCards(
            [1n, 2n],
            { account: player1.account }
        );

        const fusedCard =
            await nft.read.getCard([3n]);

        assert.equal(
            fusedCard.cardTypeId,
            14n
        );

        assert.equal(
            fusedCard.evolutionStage,
            0
        );

        assert.equal(
            await nft.read.tokenURI([3n]),
            secondFusionURI
        );

        assert.equal(
            await nft.read.balanceOf([
                player1.account.address
            ]),
            1n
        );
    });
});
