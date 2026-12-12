// Generates assets/profile-card.svg from live GitHub data.
// Usage: node scripts/generate-card.mjs            (needs network, optional GITHUB_TOKEN)
//        node scripts/generate-card.mjs --offline  (uses fallback numbers)
import fs from "node:fs";

const USER = process.env.GH_USER || "shrabontiii25";
const TOKEN = process.env.GITHUB_TOKEN;
const OFFLINE = process.argv.includes("--offline");

const PROFILE = {
  name: "Shrabonti",
  hello: "HELLO, WORLD. I'M",
  tagline: "CS @ Monash University Malaysia",
  stack: "Machine Learning  /  Full-Stack  /  Blender + Unity",
  location: "Malaysia",
  status: "OPEN TO INTERNSHIPS  ·  NOV 2026 – FEB 2027",
};

// 56x56 pixel-art avatar ('.' = transparent). Regenerate from any image if you change your picture.
const PIXELS = [
  ". . . . . . . . . . . . . . . . . . . . . . . . cac964 dddb68 eae669 f1ed6b f1ed6b eae668 dddb66 cac963 . . . . . . . . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . . . . f0ec6c f2ee6c f2ee6c f2ee6c f2ee6c f2ee6c f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6b f2ee6a f2ee6b f2ee6b f0ec6c . . . . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . e4e269 f2ee6c f2ee6c f2ee6c f2ee6c f2ee6c f2ee6c f2ee6c f2ee6c f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6b f2ee6b e4e268 . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . efeb6c f2ee6c f2ee6c f2ee6c f2ee6c f2ee6c f2ee6b f3ef6a f3ef6a f4ef6b f4f06b f3f06a f4f06a f5ef69 f4ef69 f3ef6a f4f069 f4ef69 f3ef69 f3ef6a f3ef6a f2ee6a f2ee6a f2ee6b f2ee6c efeb6b . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . e1df69 f2ee6c f2ee6c f2ee6b f2ee6b f3ee6c f2ee6c f3ee6a f5f069 d2ce63 c9c760 e9e56c a9a653 6d693a 3c3c22 302f1c 33331e 46452a 676639 9d9a4e dcd766 f2ed6b e3de68 f1ed67 f2ee6a f2ee6c f2ee6c f2ee6b f2ee6a e2de67 . . . . . . . . . . . . .",
  ". . . . . . . . . . . . f2ee6c f2ee6c f2ee6c f2ee6a f3ef6a f0ea6b b7b35f 706e3e 888447 c4c065 282926 252623 151811 0d0e0b 131410 171814 1b1b18 1e1e1b 21221e 232320 22231f 20211c 4c4b35 ddda76 f5f16c f3ef6b f2ee6b f2ee6b f2ee6a f3ec69 f2ee6a f2ee6a . . . . . . . . . . . .",
  ". . . . . . . . . . cecd64 f2ee6c f2ee6b f2ee6a f2ee6c f1ed6e a8a454 2f2f21 181916 171814 0c0c0a 171a14 121511 0e110e 151612 0f120f 0d110d 0a0d09 090a07 080b07 090c08 0d110d 181815 222220 2c2e2e 3b3c37 aca657 f4ef6d f2ee6b f2ee6a f2ee6a f3ed69 f2ee6a f2ee6a f3ed6a cfcc62 . . . . . . . . . .",
  ". . . . . . . . . e7e368 f2ee6a f2ee6a f2ee6a f3ef6b ece66e 615e37 232523 3a3d3c 1e201e 0b110c 13341d 1d201b 141512 080b08 0d100c 12120f 10130f 1f201d 191a17 10110e 090d09 080b07 080b07 0c0f0b 242726 343636 292a25 aba952 f4f06b f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f3ed6a e8e267 . . . . . . . . .",
  ". . . . . . . . e1df66 f2ee6a f2ee6a f2ee6a f3ef6a e4df6b 47462b 21241f 2e312e 0f1310 133d20 239649 25ad57 19201a 1d1e1a 080b07 0c0f0c 141511 0e0f0c 0c0f0b 1f201d 1e1f1c 181b17 0f130f 090c08 090c08 090c0b 181916 222320 272721 d1cb61 f3ef6b f2ee6a f2ee6a f2ee6a f2ee6a f3ee6a f2ee6a f3ec69 e4de66 . . . . . . . .",
  ". . . . . . . e9e568 f2ee6a f2ee6a f2ee6a f3ef6b e5de6b 3a3a24 121611 1d211d 0b140d 1d7a3c 23b654 21b652 25b355 1e3322 242521 0b0e0a 090c08 1a1b18 141511 080b08 0e0f0c 1d1d1a 1d1e1a 1d1e1a 161915 0b0e0a 0a0b07 090c08 10110e 232321 6a673f f4f06a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ed69 f3ed6a f3ed6a eae568 . . . . . . .",
  ". . . . . . dcda66 efe96b dfd96a f4ef6a f4f06b dedb73 3d3a24 0e110e 1a1e1a 0c1b10 249047 21b853 21b751 21b652 21b652 1e4e2d 292926 151613 0a0a07 1a1a17 181b17 0c0d0a 0a0a07 0d100c 1b1e19 1e1f19 1e1e1b 1a1b17 0c0f0c 090c08 080b07 171917 30302a ded967 f2ee6a f2ee6a f2ee6a f2ee6a f3ee6a f3ed6a f4ed6a f3ed6a f2ee6a ddd965 . . . . . .",
  ". . . . . . f2ee6b f2ed6f 696540 5b5b3b 4a4b2e 181815 131714 101410 0f1510 1f7d3f 23bb55 23ba54 22b953 21b752 21b753 1f7b3c 282828 242421 0a0b08 101310 1d1e1a 10110e 090c08 090c08 121511 1e1f1b 21211f 202320 202322 0c0f0c 080b07 0b0e0a 292b29 acaa59 f3ef69 f2ee6a f2ee6a f2ee6a f3ee6a f3ed6a f3ed6a f3ee6a f2ee6a f2ee6a . . . . . .",
  ". . . . . f2ee6a f2ee6b f4f06b e7e368 b2af57 8f8d52 161611 0c0f0c 0c0f0c 103f1e 24b955 22bc55 25bd58 25bc56 24ba55 23b954 25ad52 19241b 292929 131411 0b0e0a 1e1f1b 171814 090c08 090c08 090c08 191d19 2a2a2a 2d2f2d 2c2e2e 1a1d1c 090c08 090c08 181a18 87864f f4f069 f2ee6a f2ee6a f2ee6a f2ee6a f2ed69 f3ee6a f3ed6a f2ee6a f2ee6a f2ee6a . . . . .",
  ". . . . e7e468 f2ee6a f2ee6a f2ee6a f2ee69 f4ef6a bcb85f 424131 0d100c 090e09 249649 23bc55 34af56 4d9257 28bf5a 24bd57 23ba54 22b753 1c5f31 1f2221 202020 0a0d09 181815 20211e 0d100c 080c08 090c08 0e110d 282b2a 2e2e2e 2a2a2a 202222 0a0d0a 090c08 0a0d0c 4e4e2f f4ef6b f2ee6a f2ed6a f2ed6a f3ed69 f2ee6a f3ed6a f3ee6a f2ee6a f2ee6a f2ee6a e8e367 . . . .",
  ". . . . f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f3ef6a c5c46f 43432e 0a0a07 0e180e 2baa53 22bd55 528b57 864450 29c05b 26be58 26a953 238d45 278b4a 182018 1b1d1b 10110e 0b0f0b 252825 1e1e1b 090c08 090c08 090c08 1c1c19 242424 1c201f 171a17 090c08 0b0b08 090c08 212119 eee870 f2ee6a f2ee6a f3ed6a f3ec69 f2ed69 f3ee6a f4ed6a f4ed6a f2ed69 f2ee6a f2ee6a . . . .",
  ". . . f1ed6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f3ef6b d1cc6b 383828 28271d 0c150d 0f2d15 25a350 29c15b 2cbf5b 28c05a 29bb5a 112e18 080c07 0b160c 0e1c10 0e120f 10130e 090c08 171a16 2b2c28 141511 090c08 090c08 0f100d 1a1b18 141713 151613 090c08 090c08 090c08 404031 cdc95f f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f3ed6a f3ec69 f3ed6a f3ed6a f3ed69 f2eb69 . . .",
  ". . . f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f3ef6c 65623a 68663d 10341a 22a14c 1e9043 25be58 28bf5a 28be59 24a950 196630 1c7d3d 1e9044 1e9145 1a7338 09120a 090c08 090c09 21221f 22221f 0c0f0b 090c08 0a0d09 141713 0e0e0b 11120f 090c08 090c08 0a0b08 53533a b9b655 f2ee69 f2ee6a f2ee6a f2ee6a f1ee6a f3ee6a f4ed6a f4ed6a f2ee6a f3ed6a f3ec69 f3ec69 . . .",
  ". . ede969 f2ee6a f2ed69 f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ef6b e1db6a 7e7b46 0b1b0e 208f42 24b152 23b752 24ba56 25bb57 1eab4b 19823b 1d9a49 23b956 23b051 1faa4c 1e823f 0e2815 080b07 0c100c 1e1f1c 151512 090c08 090c08 10130f 0a0b08 0a0b08 080c08 090c08 0a0b08 585637 bcb85e f3ee68 f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f3ed69 f4ed6a f2ee6a f2ee6a f3ed69 f3ed6a eee769 . .",
  ". . f2ed6a f2ed69 f2ed6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f4ef69 908d4a 0a0d09 3a452a 474b2d 209246 20b04f 22b453 1f8b42 194d2b 182c1d 1c3b25 226537 229548 24a84e 24a74e 185027 0e150d 0b0c08 141411 0d100c 0b0b08 0e0e0a 090d07 0b1a0c 14311a 174224 173820 575631 bdb85f f3ee68 f2ee6a f2ee6a f2ee6a f1ed69 f2ee6a f2ee6a f3ed6a f2ed69 f2ed6a f3ed6a f3ed69 f3ec69 . .",
  ". . f2ee6a f3ed69 f3ed6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f3ef6a 9d9b4e 0d110d 71783f d45e30 532314 28ad4f 1fa94c 1a8e41 269b4a 85904c 5a2117 411113 311211 3b522e 249a48 279048 1a3822 0a0d09 080b07 171513 102013 217339 26a34f 2ab056 20a34d 20ae51 154d27 565631 bcb761 f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee69 f3ed68 f2ed69 f2ee6a f2ee6a f2ee6a . .",
  ". f3ed6a f3ec69 f3ec69 f3ed6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f3ef6a c1c05f 171a17 2c7538 a7b252 986830 2fb354 1eab4d 1ea84d 32b950 e6f270 f0c35c cf2112 b22e1c 5ab358 24b956 229f4c 183c22 11120f 12130f 10100d 239a4a 1db54e 1eaf4c 1c9242 199040 1f8841 111713 545430 bbb763 f3ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ed69 f3ed69 f3ed6a f2ed69 f3ed6a f2ee6a f3ed69 .",
  ". f3ec69 f3ec69 f3ec69 f3ec69 f2ee6a f2ee6a f2ed69 f2ee6a f2ee6a f2ee6a f3f069 e7e56c 1f3422 25b655 21b853 20b552 25b857 20b04f 1eae4d 22b552 2eb852 45c159 49b758 31ac53 26bd58 25bb58 23b153 204c2a 151513 222320 161a16 209546 1dae4c 20b351 14913d 1f9e4a 0e2515 151715 555433 bcb761 f3ee69 f2ee69 f2ed69 f2ee6a f2ee6a f2ee6a f2ee6a f3ed6a f3ec69 f3ec69 f3ec69 f3ed6a f2ed6a f3ec69 .",
  ". f3ec69 f3ec69 f3ec69 f3ec69 f2ee6a f2ee69 f2ed69 f2ed69 f2ee6a f2ee6a f2ee6a f4ef69 528142 22b955 20b754 1ea94d 20b653 20b04f 1dac4b 1fb04e 22b754 24bd56 28bf59 26bf56 26bf56 25bb57 20ac4e 1b6031 171616 242420 1d231d 1e8b3f 1aa648 1eb350 23ae50 174a28 0a0a08 171815 52532f c1bb63 f2ee6a f2ee6a f3ec69 f3ed69 f2ed69 f2ee6a f2ee69 f2ee6a f2ed69 f2ed69 f3ed69 f3ec69 f3ec69 f3ec69 .",
  ". f3ec69 f3ec69 f3ec69 f2ee6a f2ee6a f2ed69 f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f3ef6a 91d462 22b853 1eab4d 1fb24f 22b853 1faf4f 1eae4d 21b251 1fb250 22b955 27be59 29be5a 26bd58 22b754 1ca54a 1f8242 151814 242323 1f3226 1e9142 1aa548 20b050 216336 171814 0a0b08 151817 535232 c1bc65 f2ee6a f2ee6a f2ed6a f3ed6a f2ee69 f2ee69 f2ee6a f1ed69 f2ee6a f2ee6a f3ec69 f2ed6a f3ec69 f3ed6a .",
  "e5df66 f3ec69 f3ec69 f3ec69 f3ec69 f2ed6a f3ed69 f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f3ef69 98d65e 21b351 1ea249 22b151 1fa94c 1c9b44 20b150 22b553 21b351 21b251 23b856 24bc57 24ba55 20b14f 1ca047 1f9447 141d13 21221f 1e4b2c 1e9543 21b352 206333 20201d 1a1a17 090c08 141614 444435 bcb65c f2ee69 f2ee6a f2ee6a f2ee6a f2ed69 f3ee68 f3ed6a f3ec69 f2ed68 f3ed69 f2ee6a f3ed68 f2ed69 f3ec69 e5df66",
  "f3ec69 f3ec69 f3ec69 f3ed6a f2ee69 f2ee6a f1ed69 f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f3ef69 addb65 21ad4f 1c9a46 1c9444 1c9345 1c9045 1daf4e 21b653 20b653 22b352 20b150 22b352 22b250 1fa649 1d9e48 1c9948 0f1c11 1a1b17 228040 24ac50 144723 141512 232321 1d1d1a 0a0d09 131411 171614 d0ca61 f2ee69 f2ee6a f2ee6a f2ee6a f2ee6a f2ee69 f3ed69 f3ed68 f4ee68 f2ed69 f1ed69 f3ed68 f3ec69 f3ec69 f3ec69",
  "f3ec69 f3ec69 f2ed69 f2ee6a f2ee68 f2ee69 f2ee69 f2ee6a f1ed69 f2ee6a f2ee6a f2ee6a f3ef69 dde86a 28ad51 21a24c 28a24b 26a74d 22b353 21b954 22b853 21b753 22b453 1eae4e 1da94b 20a74a 1da148 1c9b48 219549 0c1b11 121d14 27964a 102815 0d0e0b 141411 242421 1f1f1c 0e0f0c 11110f 161613 d2cb61 f2ee69 f2ee6a f2ee6a f2ee6a f2ed69 f2ed68 f3ed68 f3ed6a f3ec69 f1ed69 f2ed69 f3ed6a f3ec69 f3ed69 f3ec69",
  "f3ec69 f2ec69 f3ec69 f3ed69 f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f3ee6a f2ee70 2e6f39 496a2f 941105 871e0a 64602c 4c7a37 4a7d39 438d41 22b453 1eae4e 1ca84b 1fa548 1c9d47 1e9646 1d8d43 0b150b 174724 269c4d 0a0e08 161612 131310 252523 22221f 11110e 0c0e0c 151717 9b9649 f3ee69 f2ee6a f2ee6a f2ee6a f2ed69 f2ed68 f2ed69 f2ed69 f2ec69 f3ec69 f3ec69 f3ec69 f2ed69 f3ed69 f3ec69",
  "f3ec69 f2ed69 f2ed69 f3ec69 f3ed69 f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f0ec70 1b2214 319249 981406 b00000 ab0000 b00000 941d0c 35a14b 20b651 1eaf4e 1fa74b 1ea349 1b9a45 1d9445 1c7438 0a110b 1f7f3b 22aa4f 0c1d10 22221e 11110e 252523 232321 141512 0a0b08 11120f 585635 f4f06b f2ee6a f2ee6a f2ee6a f2ee69 f2ee68 f2ed69 f2ed6a f2ed69 f3ec69 f3ec69 f3ed6a f2ee69 f3ed69 f3ec69",
  "f3ec69 f3ec69 f3ec69 f3ec69 f1ed69 f2ed6a f2ed6a f3ed6a f3ed6a f3ee69 f3ee69 f2ee6a f3ef6a dcd769 10130e 1e4a2b 8a3a1c b60000 b30001 7e3c1b 31a74c 20b855 22b552 1fae4d 1da64b 1d9f49 1c9946 1e9346 184b2b 142418 239949 1eab4b 102f19 2a2b27 10100d 222320 242421 171815 0c0c09 0d0d0a 13130d e2de68 f2ee6a f2ee6a f2ee6a f2ee6a f2ee69 f3ed68 f2ed69 f2ed69 f2ec69 f3ed68 f4ed69 f2ee69 f3ec69 f3ec69",
  "f3ec69 f3ec69 f3ec69 f3ec69 f3ec69 f2ed6a f2ee6a f2ed69 f2ed69 f2ee69 f2ee6a f2ee6a f3ef6a 8a844f 121210 1c1c1c 2a552a 49843b 3f9243 25b755 21b754 21b654 22b351 1dac4c 1fa44a 1b9743 1a853b 228b43 0f160f 20542d 20a44a 20aa4d 164424 30312e 11120f 1c1c19 232320 1b1b18 0d0d0a 10100d 0d0e0a 918b4c f4ee6a f2ee6a f2ee6a f2ed69 f2ed69 f2ee6a f2ee6a f3ec69 f3ed68 f3ed67 f4ee68 f2ee69 f2ed69 f3ec69",
  "e8e265 f3ec69 f3ec69 f3ec69 f3ec69 f3ec69 f3ec69 f3ec69 f2ed6a f2ee6a f2ee6a f4ee6a c4bc62 5c5b40 121412 20201e 4a4c2f 4fc45d 25be59 25bd5a 21b855 20b653 24ad52 1d9b47 1a873c 177c37 1d883e 226739 0a0b07 1c542b 22aa4e 1ea74b 1a5c2d 30302d 161613 12120f 1d1d1a 1b1b18 0e0f0c 151511 0d0d0b 262519 eee86e f2ee69 f2ee6a f3ec69 f3ed69 f2ee6a f2ed6a f2ed68 f3ed67 f4ed68 f4ee68 f3ed68 f2ee6a e8e267",
  ". f3ed68 f3ec69 f3ec69 f3ec69 f3ed69 f3ed69 f3ed6a f2ee6a f2ee6a f2ee6a f4ef6f b2ad6b 21241e 1b1c18 1d1f1d 79763f aadd64 26b855 23b957 3ab954 81c763 1a2a18 11381c 177a38 19873b 21a74f 193922 0c0c0a 1f4926 26b054 1ea84a 1a7236 262826 1a1b18 0a0d09 1b1b18 1a1b18 12130f 141411 10100e 151613 a3a055 f3ef6a f2ee6a f2ed69 f3ed69 f2ee6a f2ee6a f2ee6a f2ee6a f3ed69 f3ed68 f3ed69 f3ed69 .",
  ". f3ec69 f3ec69 f3ec69 f3ed69 f2ee68 f2ee69 f2ee6a f2ee6a f2ee6a f2ee6a f3ef6b a49e5d 191919 242421 181914 cec967 f4f06b d6e96a cee667 f2f069 beb967 282818 0b0f0a 196a31 20ad4f 23a34f 121a13 0b0c08 152c18 25b053 1ea84c 218941 1a201a 181a18 090c08 161613 1c1d1a 191a16 0c0d09 141614 0e0e0e 353424 f0ec6e f2ee6a f2ee6a f2ee6a f2ee6a f2ed6a f2ed69 f2ec69 f2ed69 f2ed6a f1ed69 f3ec69 .",
  ". f3ec69 f3ec69 f3ec69 f3ec69 f2ed69 f2ed6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a e2dd6d 1d1d19 151612 43412b f4ee70 f4ef69 f3f069 f4f069 f3ec70 b0ab59 454226 0c0c09 12341d 20b751 1c803b 151613 100f0c 08110b 25af52 1ead4d 1f9c4b 16271b 20211e 0e0e0b 0d0e0b 1b1b18 1c1c19 181815 0c0d0a 0e0e0e 0f100d a09e52 f4ef69 f2ee6a f2ed69 f2ee69 f3ed6a f3ec69 f3ec69 f2ed6a f4ed69 f3ed68 f2ed68 .",
  ". f3ec69 f3ec69 f3ec69 f3ec69 f3ec69 f3ec69 f2ed6a f2ed6a f2ee6a f2ee6a f2ee6a e4e06d 151811 151610 b7b35d f4f069 f3ef68 f3ef69 f4ef68 c1bc5d bfbc5c 797843 080c08 0b0f0b 25a44b 1d7838 1d1d19 141411 0d100b 229345 20b24f 1ca44a 1e853e 1e2720 10100d 0f0f0c 0f0f0c 1a1a16 1e1e1a 1c1c19 10100d 090c08 2d2d1d ebe56a f2ee69 f2ee6a f2ee6a f2ed69 f3ec69 f2ec69 f2ec69 f3ed68 f3ed67 f3ed68 .",
  ". . f3ec69 f3ec69 f3ec69 f3ed69 f3ed69 f2ed69 f2ee6a f2ee6a f2ee6a f2ee6a a7a454 0b0e0a 69673a f3ef68 f3f068 f3ef69 f3ef6a f5f069 bbb557 8fb257 50ba59 27a84f 24a44f 25af50 1b803a 22221f 181815 1a1c1a 1a542a 21b652 1eaa4d 1da24b 1c6736 131410 10110e 121310 0f0f0b 171814 1f201d 21221e 11120e 090c08 6a6638 f4ef69 f2ee6a f3ed6a f3ec69 f3ec69 f2ed69 f1ed69 f3ee68 f3ed67 . .",
  ". . f3ec69 f3ec69 f3ec69 f3ec69 f3ec69 f3ed69 f2ee6a f2ee6a f2ee6a f4ef6b 6b663b 29281a e9e36e f3f069 f2ef68 f2ee6a f3ee6a f5f069 bce169 28b855 21b752 23b652 23b653 20b652 25ab50 213524 282826 1d1d1d 0f1812 25a24d 1db451 1ca94c 1fa34c 184424 0e0e0b 161714 181815 0f0f0c 12130f 1d1d1a 1f1f1d 0f110f 0d100a aeab59 f3ee6b f2ee6a f3ed6a f3ed6a f3ed69 f2ed69 f3ee68 f3ed67 . .",
  ". . f1ea68 f3ec69 f3ec69 f3ec69 f3ec69 f3ec69 f3ed69 f2ee6a f2ee6a ede86f 524f39 615f35 f4f068 f3ef69 f2ee6a f2ee6a f2ee6a f3ef69 53c159 21b856 20b752 20b653 22b554 21b753 22b754 1c853e 242726 222220 131411 113419 23af51 20b250 1eae4d 21a14c 122e1b 0e0e0b 10110e 161613 10100d 0c0c09 151515 181b1a 0d0e0b 3b3929 cec96a f3ef6a f2ee6a f2ee6a f1ed69 f2ee6a f4ee68 f1eb66 . .",
  ". . . f3ec69 f3ec69 f3ec69 f3ec69 f3ec69 f3ec69 f3ed6a f2ee6a dad568 5f5d3f 848044 f4f06a f2ee6a f2ee6a f2ee6a f2ee6a e8ee6d 2fb454 20b652 21b753 22b553 22b454 21b754 25bd59 23b053 1a3b20 161513 1a1b18 171713 1c642f 21b653 20b152 20ac50 227a49 0d1314 12130f 0b0b08 0c0c09 0d0d0a 0b0e0a 141512 0e0f0c 0e0f0c a49d5b c7bf61 f5ef6b f2ee6a f2ee6a f3ed6a f3ed68 . . .",
  ". . . f3ec69 f3ec69 f3ec69 f3ec69 f3ec69 f3ec69 f2ed6a f2ee6a eee972 737048 706e3c f4f06a f2ee69 f2ee6a f2ee6a f2ee6a cfe268 26b152 21b453 22b553 23b654 21b653 20b652 23b956 25bb58 2d8a49 0c140c 0c0c09 0c0d0a 102013 29a856 227455 204955 1e3054 1d294b 0f1217 171814 0d0e0b 090c08 0d0e0b 0c0c09 0e0f0b 0c0d0a 55532d e7df6b d7d06b f4ee6a f2ee6a f3ed6a f3ec69 . . .",
  ". . . . f3ec69 f3ec69 f3ec69 f3ed69 f3ec69 f3ee6a f2ee6a f2ee6a c6c263 79744c f5ed6f f4ee68 f2ef6a f2ee6a f2ee6a b3db64 23b452 1fb151 21b353 21b754 21b753 20b651 20b651 23ba56 27a04c 1d3d24 12120e 151613 080b08 1e314e 212c58 202d57 332653 761451 840a41 210c10 1a1d18 151613 0f0f0c 141512 121310 0c0f0b 14140d bfbc6a b2ad59 f3ef6a f2ee6a f3ed6a . . . .",
  ". . . . eee769 f3ec69 f3ed6a f3ed6a f2ed69 f2ee6a f2ee6a f2ee6a f3ed6c b3ab5f eee86a f3ee68 f2ee6a f2ee6a f2ee69 9bd161 22af50 1faf50 20b051 21b654 21b754 21b653 20b653 1fb552 24a650 245132 151512 181915 090c0c 1f2c4e 242c56 69194f b70149 c10045 c10045 a7013d 2c0917 1c1c18 1e1e1b 1a1b17 161714 0e0f0c 0a0d0a 8e8b4a f3ef6b f2ee6a f2ee6a ede669 . . . .",
  ". . . . . f3ec69 f3ec69 f3ec69 f2ed69 f2ee6a f2ee6a f2ee6a f2ee6a eae469 f4ef6b f3ee69 f2ee6a f2ee6a f3ef69 82c95d 20af4e 1fad4f 1da348 1fb452 20b653 20b553 20b653 22a553 215a52 23282d 11110e 11110e 161b29 2b2752 910a4b c00046 c10046 c00046 bf0146 bf0045 a7013d 20070d 151612 1f221e 232320 21221f 0c0c09 7c7841 f5ef6a ede969 86874a . . . . .",
  ". . . . . . f3ec69 f3ee6a f3ed6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee6a f2ee69 f2ee69 f2ee6a f2ee6a f3ee69 6bc159 1fae4e 249b53 305259 24a357 1fb553 22a154 216455 1d3157 18203c 161713 111112 191d30 33234e a3054d bf0045 bf0046 bf0046 bf0046 bf0046 bf0046 c00045 a80244 270a15 10110d 181815 272724 1d1d1d 5a5734 f4ee6b 6a6c3f . . . . . .",
  ". . . . . . e8e368 f2ee6a f2ee6a f2ee6a f3ee69 f2ee6a f2ee6a f2ee6a f2ee6a f2ee69 f2ee6a f2ee69 f3ef6a 58c15a 269b53 3a3762 422267 38365f 226057 1e2f56 1d2c54 15203a 101721 1a2133 202a4d 342452 a60549 c00046 bc0147 be0146 c20046 bd0246 bf0046 c00048 940a4d 3e2353 2a294f 151a24 181915 11120f 21211e 333222 a49d58 10151c . . . . . .",
  ". . . . . . . f0eb69 f3ed69 f2ed69 f2ee69 f3ed69 f2ed69 f2ee6a f2ee6a f2ee6a f2ee69 f2ee67 f1ef6b 4ea158 3c3761 3c2463 2e285f 212e58 202d57 202d57 1f2e55 202e55 202d57 212c56 442052 ae034a bf0046 bd0046 bc0147 bf0046 bc0146 bd0046 bf0046 9f064d 2a2a54 202f57 202d57 1f3c4f 1c3129 1b1c19 151513 4d4c2f a7a558 . . . . . . .",
  ". . . . . . . . ece768 f2ee6a f2ee6a f2ed69 f3ec69 f2ee6a f2ee69 f2ee69 f2ee68 f3ef68 cec86c 3f3c5c 2a2c59 212d56 202f57 202f57 202f57 1f2e56 1f2e55 202d57 322653 7b104d ba0049 bf0049 ba0146 ba0146 be0046 b80246 bc0046 be0046 bb0049 452054 212f57 202e56 1e5a52 22af55 23af56 205332 161818 5b5a36 . . . . . . . .",
  ". . . . . . . . . efeb68 f2ee69 f2ee68 f4ee68 f2ee68 f2ee68 f3ee69 f3ee6a d5cd6b 3b3e58 223154 212f56 1e2f57 202f57 202f57 212c56 202e55 322653 6f1450 b00249 c00047 be0046 b80246 b90246 bd0045 b60446 bc0046 be0046 c00046 9c084a 232b56 212d56 1d3854 24ac55 24bb58 25bd58 27ac56 1a2b20 . . . . . . . . .",
  ". . . . . . . . . . e0dc65 f2ee68 f2ee68 f2ee68 f2ee69 f2ee6a f3ef6a 9d9f5e 202e55 202f54 222c53 312754 4f1e52 681750 7b124c 930a4b b50148 c00047 be0047 ba0147 b70446 b90146 b90146 b70446 bb0046 c00046 bd0046 c00046 761251 212d57 202f57 237656 24b755 23b655 1fb150 21a44f . . . . . . . . . .",
  ". . . . . . . . . . . . f2ee68 f2ee6a f2ee6a f2ee6a f3ee6a 93945c 282a53 67184f a1064a b80149 c00046 c10047 c00047 bf0047 be0146 bc0146 b90347 bc0146 bd0146 ba0146 b30646 bd0046 c10046 be0046 b90146 bf0046 541e51 202f57 1e2f57 249657 1faf50 20ac4f . . . . . . . . . . . .",
  ". . . . . . . . . . . . . ede969 f2ee68 f2ee69 f2ee69 ac975e a3064b c10047 bf0046 be0046 be0046 be0046 bf0146 be0146 be0146 be0146 be0046 c10046 ba0147 b40547 ba0146 bf0046 c00045 b90146 bc0046 be0048 3a2554 202f57 1d3054 20a151 1faa4d . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . f2ee69 f3ee6a e3b262 c00046 bf0046 be0046 bd0046 b80246 b90246 be0147 be0046 bf0146 bf0146 bf0046 bc0147 b20646 bc0147 be0045 bf0046 bf0045 b60446 bf0045 b5014b 292a53 202f57 1d3953 . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . f1dd6d bd0843 bf0046 bd0146 b80247 bc0147 bf0146 be0146 be0146 be0146 bf0146 bc0146 b20647 ba0247 c00046 be0046 bf0047 b70246 bd0046 c00046 98094d 222c56 . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . . . . bb0247 be0047 bf0046 be0146 bf0146 bf0146 c00046 bd0146 b20546 b80246 bf0047 be0046 be0046 bb0247 b80246 bf0046 . . . . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . . . . . . . . b40345 bd0045 bf0047 b60447 b90146 be0046 be0046 b50345 . . . . . . . . . . . . . . . . . . . . . . . .",
].map((r) => r.split(' '));

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const headers = {
  "User-Agent": "profile-card-generator",
  Accept: "application/vnd.github+json",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function gh(url) {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.json();
}

async function loadData() {
  const fallback = { repos: 11, stars: 0, contributions: 140, followers: 2 };
  if (OFFLINE) return fallback;
  try {
    const user = await gh(`https://api.github.com/users/${USER}`);
    const repos = await gh(`https://api.github.com/users/${USER}/repos?per_page=100`);
    const stars = repos.reduce((n, r) => n + (r.stargazers_count || 0), 0);

    let contributions = fallback.contributions;
    if (TOKEN) {
      const q = {
        query: `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions}}}}`,
        variables: { login: USER },
      };
      const r = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify(q),
      });
      const j = await r.json();
      contributions =
        j?.data?.user?.contributionsCollection?.contributionCalendar?.totalContributions ??
        contributions;
    }

    return {
      repos: user.public_repos,
      stars,
      contributions,
      followers: user.followers,
    };
  } catch (e) {
    console.warn("Falling back to defaults:", e.message);
    return fallback;
  }
}

function render(d) {
  const W = 900, H = 440;
  const cx = 735, cy = 190, R = 118;

  const N = PIXELS.length, CELL = (R * 2) / N;
  const ox = cx - (N * CELL) / 2, oy = cy - (N * CELL) / 2;
  const rects = [];
  PIXELS.forEach((row, y) =>
    row.forEach((c, x) => {
      if (c === ".") return;
      rects.push(
        `<rect x="${(ox + x * CELL + 0.35).toFixed(2)}" y="${(oy + y * CELL + 0.35).toFixed(2)}" width="${CELL - 0.7}" height="${CELL - 0.7}" rx="0.8" fill="#${c}"/>`
      );
    })
  );
  const avatar = `<circle cx="${cx}" cy="${cy}" r="${R + 2}" fill="#0c1124"/>\n  <g>${rects.join("")}</g>`;

  const stats = [
    ["REPOSITORIES", d.repos, "#f5e663"],
    ["CONTRIBUTIONS", d.contributions, "#ff3d8b"],
  ];
  const statSvg = stats
    .map(([label, val, color], i) => {
      const x = 48 + i * 260;
      return `
      <circle cx="${x + 4}" cy="352" r="4" fill="${color}"/>
      <text x="${x + 16}" y="356" class="label">${label}</text>
      <text x="${x}" y="398" class="num">${esc(val)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(PROFILE.name)} GitHub profile card">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0a0e1c"/>
      <stop offset="1" stop-color="#150b1f"/>
    </linearGradient>
    <linearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f5e663"/>
      <stop offset="0.55" stop-color="#34d36b"/>
      <stop offset="1" stop-color="#ff3d8b"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#34d36b" stop-opacity="0.28"/>
      <stop offset="0.6" stop-color="#ff3d8b" stop-opacity="0.10"/>
      <stop offset="1" stop-color="#ff3d8b" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M28 0H0V28" fill="none" stroke="#ffffff" stroke-opacity="0.035"/>
    </pattern>
    <clipPath id="clip"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>
    <style>
      text { font-family: 'SF Mono','Fira Code',Consolas,'Courier New',monospace; }
      .tiny  { font-size: 11px; letter-spacing: 3px; fill: #7f8ab0; }
      .hello { font-size: 12px; letter-spacing: 4px; fill: #ff3d8b; }
      .name  { font-size: 70px; font-weight: 700; fill: url(#grad); }
      .sub   { font-size: 17px; font-weight: 600; fill: #e8ecff; }
      .stack { font-size: 13px; fill: #9aa5cf; }
      .pill  { font-size: 11px; letter-spacing: 2px; fill: #f5e663; }
      .label { font-size: 10px; letter-spacing: 3px; fill: #7f8ab0; }
      .num   { font-size: 34px; font-weight: 700; fill: #f4f6ff; }
      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes pulse { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
      .ring  { transform-origin: ${cx}px ${cy}px; animation: spin 40s linear infinite; }
      .dot   { animation: pulse 2s ease-in-out infinite; }
    </style>
  </defs>

  <rect width="${W}" height="${H}" rx="22" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" rx="22" fill="url(#grid)"/>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="22" fill="none" stroke="#ffffff" stroke-opacity="0.08"/>

  <text x="48" y="48" class="tiny">~/${esc(USER)}  ·  PROFILE</text>
  <text x="${W - 48}" y="48" text-anchor="end" class="tiny">@${esc(USER)}</text>

  <text x="48" y="108" class="hello">${esc(PROFILE.hello)}</text>
  <text x="46" y="182" class="name">${esc(PROFILE.name)}</text>

  <text x="48" y="226" class="sub">${esc(PROFILE.tagline)}</text>
  <text x="48" y="252" class="stack">${esc(PROFILE.stack)}</text>
  <text x="48" y="276" class="stack">${esc(PROFILE.location)}</text>

  <rect x="48" y="292" width="318" height="26" rx="13" fill="#f5e663" fill-opacity="0.08" stroke="#f5e663" stroke-opacity="0.35"/>
  <circle class="dot" cx="66" cy="305" r="4" fill="#34d36b"/>
  <text x="78" y="309" class="pill">${esc(PROFILE.status)}</text>

  <circle cx="${cx}" cy="${cy}" r="${R + 70}" fill="url(#glow)"/>
  <g class="ring">
    <circle cx="${cx}" cy="${cy}" r="${R + 22}" fill="none" stroke="url(#grad)" stroke-width="2" stroke-dasharray="90 40 14 40" stroke-linecap="round"/>
  </g>
  <circle cx="${cx}" cy="${cy}" r="${R + 8}" fill="none" stroke="#ffffff" stroke-opacity="0.12"/>
  ${avatar}

  <line x1="48" y1="330" x2="${W - 48}" y2="330" stroke="#ffffff" stroke-opacity="0.1"/>
  ${statSvg}
</svg>
`;
}

const data = await loadData();
fs.mkdirSync("assets", { recursive: true });
fs.writeFileSync("assets/profile-card.svg", render(data));
console.log("Wrote assets/profile-card.svg", data);
