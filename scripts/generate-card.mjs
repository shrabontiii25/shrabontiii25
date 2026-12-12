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
  stack: "Cybersecurity  /  Software Engineering  /  Full-Stack",
  location: "Malaysia",
};

// 72x72 pixel-art avatar ('.' = transparent). Regenerate from any image if you change your picture.
const PIXELS = [
  ". . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . bcbf69 dfe079 f8f879 ffff7b ffff7d ffff81 ffff79 f8f877 dfe077 bcbf68 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . . . . . . . . . . ffffa0 ffffba ffffb7 ffffa9 ffff99 ffff8f ffff87 ffff7d ffff7c ffff7d ffff81 ffff7c ffff80 ffff85 ffff8d ffff96 ffffa8 ffffb5 ffffba ffffa0 . . . . . . . . . . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . . . . . . . ffffb2 ffffc7 ffffb8 ffff97 ffff87 ffff7c ffff7c ffff7d ffff7d ffff7d ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff7b ffff79 ffff79 ffff82 ffff9a ffffb7 ffffc4 ffffae . . . . . . . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . . . . . ffffc6 ffffb9 ffff95 ffff7c ffff7c ffff7d ffff7e ffff7e ffff7e ffff7e ffff7e ffff82 ffff7d ffff79 ffff76 ffff74 ffff74 ffff74 ffff76 ffff79 ffff7b ffff7c ffff7d ffff7c ffff7b ffff79 ffff81 ffff94 ffffb8 ffffc1 . . . . . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . . . ffffc9 ffffaf ffff86 ffff7b ffff7e ffff80 ffff7e ffff82 ffff7e ffff76 ffff77 ffff73 ffff72 ffff79 ffff92 ffffb2 ffffc9 ffffcb ffffc6 ffffc8 ffffc1 ffffa8 ffff87 ffff77 ffff72 ffff7b ffff7c ffff7c ffff7c ffff7b ffff7b ffff87 ffffae ffffc6 . . . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . ffffc4 ffffb3 ffff87 ffff7c ffff81 ffff7d ffff72 ffff77 ffff83 ffff76 ffff6e ffffa4 ffffb4 ffffc2 ffffcc ffffdc ffffba 9e9e85 1e1c1e 030306 040908 08090d 636053 baba7e ffffb0 ffffcd ffffb9 ffff8f ffff71 ffff78 ffff7b ffff7c ffff7e ffff81 ffff7b ffff80 ffffb2 ffffc2 . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . ffffc6 ffff8f ffff7b ffff7d ffff7d ffff6f ffff87 ffffcc ffffe9 ffffcd ffffcc ffffe2 a1a07b 000000 4b4a41 7c7d68 000000 000000 000000 000000 000000 000000 000000 000000 000000 000000 000000 646955 ddd89b ffffc8 ffff6a ffff7c ffff7c ffff7d ffff7d ffff7c ffff7c ffff78 ffff8a ffffc3 . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . ffffc7 ffffa6 ffff7d ffff7d ffff82 ffff77 ffff7c ffffdd ffffab 4c4746 000000 000000 000000 e7e2b9 000000 000004 000000 000000 000000 000000 000000 000000 010000 060600 0b0d08 151912 1d1f1e 141417 000000 000000 000000 878776 ffffd1 ffff97 ffff7b ffff7d ffff7c ffff7c ffff7b ffff7b ffff7e ffff78 ffffa5 ffffc3 . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . ffffd2 ffff91 ffff7b ffff7d ffff7d ffff73 ffffa3 ffffda 3a3a3b 000000 000000 000000 000000 000000 000000 000000 000000 000000 13100b 0d0d0a 000000 000000 000000 000000 000000 000000 000000 000000 000000 0f0a0a 282622 26282b 000000 00000b ffffc8 ffff96 ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff79 ffff8b ffffcd . . . . . . . . . . . . .",
  ". . . . . . . . . . . . ffffc8 ffff80 ffff7b ffff7c ffff7d ffff71 ffffbd ffffd3 000000 000000 797b83 474642 000000 000000 000000 1f080b 181214 000000 000000 000000 010000 000000 151a18 383232 0b0a08 000000 000000 000000 000000 000000 000000 000000 33383a 64635e 000000 000000 ffffd1 ffff86 ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff80 ffffc8 . . . . . . . . . . . .",
  ". . . . . . . . . . . ffffc2 ffff7d ffff7e ffff7c ffff7d ffff73 ffffcc ecebbd 000000 0e1321 8a8a90 000000 000000 000000 47ff91 41ffaf 000000 1e1719 000000 000000 000000 030301 000000 000000 000800 2b302d 171513 13120f 000000 000000 000000 000000 000000 000000 141014 383731 000000 101229 ffffd8 ffff78 ffff7d ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff79 ffffc2 . . . . . . . . . . .",
  ". . . . . . . . . . ffffc1 ffff7b ffff7e ffff7c ffff81 ffff6e ffffcd e5e5b8 000000 03080b 494647 000000 000000 33b95d 4aff9e 1cff6a 32ff81 000000 1a0912 010000 000000 000000 0b0e0a 010000 000000 000000 010000 231f1d 0a0f0d 0e130f 0f120e 000000 000000 000000 000000 000000 000000 222318 000000 d2cc82 ffffa6 ffff79 ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff77 ffffc2 . . . . . . . . . .",
  ". . . . . . . . . ffffc3 ffff77 ffff74 ffff78 ffff72 ffff68 ffffdd cec89f 000000 000000 3c3d3f 000000 000000 4bff95 2dff85 1ac34f 1cbf4e 38ff8f 000000 180009 131512 000000 000000 171514 0f0e0b 000000 000000 000000 000000 171513 0a0808 0f0e0a 141510 000000 000000 000000 000000 000000 030300 000000 000009 ffffd7 ffff73 ffff7d ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff7c ffff7c ffff7b ffffc7 . . . . . . . . .",
  ". . . . . . . . ffffcc ffff74 f0e785 ffffcc ffffae ffffb5 ffffff a39f8d 000000 000000 1d1f1d 000000 000000 53ffa3 21f969 18b545 1dc251 1db94b 2dff7d 002e15 190000 212922 000000 000000 0b0809 181c17 000000 000000 000000 000000 010404 0f140d 080903 080805 0f0e0b 010000 000000 000000 000000 000000 1c211e 000000 f6f18d ffff96 ffff79 ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff7c ffff7c ffff7c ffff7d ffffcc . . . . . . . .",
  ". . . . . . . ffffcd ffff81 ffffa1 28245f 000000 777951 6c714a 000010 000000 000000 000000 000000 000000 4cffa1 27ff6f 1dbd53 1ec253 1dbf51 1cb54f 26ff6d 18a847 000000 353537 040401 000000 000000 181f19 080906 000000 000000 000000 000000 0e100f 0b0d09 0a0a08 050a01 171a18 0a0f10 000000 000000 000000 000000 000006 646447 ffffae ffff76 ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff8a ffffcd . . . . . . .",
  ". . . . . . . ffff9f ffff79 ffff91 f9f891 000000 000000 000000 000000 000000 000000 0a040a 000000 3dd573 30ff7e 18b449 22c254 1fc455 1ec254 1fc153 1dce54 3dff8b 000000 27091e 292828 000000 000000 10140f 12100e 000000 000000 000000 000000 000000 10120e 181715 1a1c1a 1a1d1c 3a3c38 000303 000000 000000 000000 000000 44445d ffffb9 ffff71 ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff79 ffff9f . . . . . . .",
  ". . . . . . ffffbd ffff78 ffff81 ffff77 ffff8b ffffc9 ffffc3 ffffff 121229 000000 000000 000000 000000 45ff9b 12c749 00f867 00ff6a 1cd258 22c458 21c455 1ebd4e 31ff86 094014 000000 3a3c3b 010100 000000 000000 1d181a 030804 000000 000000 000000 000000 000300 262728 2e292b 272422 312d2d 1e211f 000000 000000 000000 000000 000022 ffffd3 ffff73 ffff7c ffff7c ffff7c ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff78 ffffbd . . . . . .",
  ". . . . . ffffc7 ffff83 ffff7c ffff7c ffff7c ffff7b ffff6c ffff8a ffff9f 272746 000000 000000 000000 3ce676 2eff77 00f055 59a055 944c50 0aff69 23d05a 1fc455 1acc51 1cf963 31ff83 000000 140312 242226 000000 000000 262423 191a1a 000000 000000 000000 000000 000000 212427 2d2e2e 232121 1c1a1a 272328 000000 000000 000000 000000 000000 ffffc1 ffff85 ffff7b ffff7b ffff7c ffff7b ffff7b ffff7c ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff80 ffffc7 . . . . .",
  ". . . . . ffffa5 ffff79 ffff7c ffff7c ffff7c ffff7c ffff7c ffff80 dddcb2 5e5e5f 000000 000000 000000 77ffc8 14ff5e 00ff6d eb0032 ff000e 08ff77 1cd159 21e15e 3dff88 40ff81 5affc3 47c771 000000 1e2722 000000 000000 000100 3f3c40 171215 000000 000000 000000 000000 000000 242322 151717 080a09 080d06 000000 000000 000000 000000 000000 e6e19b ffff97 ffff79 ffff7c ffff7c ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7b ffff7b ffff7c ffff79 ffffa5 . . . . .",
  ". . . . ffffc4 ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff81 eae9b9 0b0d29 000000 000000 000000 000000 3df47b 1aff79 13eb6a 1ee669 12ef64 21ce58 46ff9c 000000 000000 000000 000000 000000 000000 17100b 000000 000000 33322d 4c4b49 000000 000000 000000 000000 000000 141310 0b0d08 000300 050600 000000 000000 000000 000000 000000 cec4ae ffff95 ffff7b ffff7c ffff7c ffff7c ffff7b ffff7c ffff7c ffff7c ffff7c ffff7b ffff7b ffff7c ffff7c ffff7d ffffc3 . . . .",
  ". . . . ffffa0 ffff79 ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffffc6 000000 46465e 000000 000600 2e9955 000000 36ff80 17e660 1ae15b 27c459 2bff77 2d8051 000000 000000 031e0b 093815 2b9655 000000 000000 000000 000000 000000 3a3736 272826 000000 000000 000000 000000 010400 040500 000000 0a0906 000000 000000 000000 000000 000000 aeb0a3 ffff87 ffff7b ffff7c ffff7c ffff7c ffff7b ffff7c ffff7c ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff79 ffff9e . . . .",
  ". . . ffffc4 ffff7e ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff73 ffffa9 adab69 5d5d71 4e2122 000000 51ffbf 048b2d 1db24e 26d260 28c95a 24c659 26eb67 23b75a 23a144 13b349 1ce264 24d65d 19db58 3bfe78 000000 000000 000000 000000 000100 424041 0f0d0a 000000 000000 000000 000000 010400 000000 000000 000000 000000 000000 000000 000000 b0afaf ffff7e ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff7b ffff7b ffffc4 . . .",
  ". . . ffffab ffff79 ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffffa1 ffffe9 000000 000000 2cef69 27ff7d 2bff77 19bd4c 22c95e 24cb56 28ea63 0ac341 007e29 1ae66c 38ff9f 3aff8c 1ad758 17da4e 41ff8d 061f0f 000000 000000 000000 080909 2e2d2b 000000 000000 000000 000000 030600 000000 000000 000000 000000 000000 000000 000000 c1bfcd ffff7d ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7b ffff78 ffffaa . . .",
  ". . ffffbe ffff86 ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7d ffff6e ffffe5 000000 000000 000000 000000 009e4f 1aff6f 13b44c 26d262 24da67 134219 03210e 000000 0a2d14 387d44 40ff88 3bff90 30ff81 42ffbe 1e7638 000000 000000 000000 000000 1f1a19 000000 000000 000000 000000 000000 000000 000000 000000 000000 000000 000000 cbc7c6 ffff73 ffff80 ffff7c ffff7c ffff7c ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff7b ffff7b ffff7c ffff7c ffff7b ffff85 ffffbd . .",
  ". . ffffbf ffff78 ffff7c ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7d ffff74 ffffd1 000001 000000 8fb58b ffffff 000000 009c55 10f060 1cbe50 10a042 175631 000000 000000 000000 000000 000000 000004 002b06 0a802d 2bcd55 5aff95 063817 000000 000000 000000 0f0e0b 000000 000000 000000 0a371e 3fa55d 54f387 40f980 64ffd5 13b75a 000000 f1f1db fffd6d ffff80 ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff79 ffff7b ffff7b ffff7c ffff7c ffff7c ffff78 ffffbe . .",
  ". . ffffa4 ffff79 ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff78 ffffc6 0a0922 000000 000000 ffffff ff0000 ae0000 13ff82 13c453 06631e 009f42 00ff6a ffffff ffbf76 a40000 310000 300000 f52b50 10903c 13fe65 37a159 2c543c 000000 000000 000000 040000 000000 47ff87 56ffb4 40ff9c 31ff81 0fb44b 009029 4affab 000000 000000 fbfbd2 eae76e ffff87 ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff79 ffff79 ffff7b ffff7b ffff7b ffff7c ffff79 ffffa4 . .",
  ". ffffaf ffff86 ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff72 ffffb7 6f6a74 000000 004512 78ff82 ffffba e27131 00f671 15c151 17a547 03c65b 10c14b ffffbd fffff3 ffc688 ff0000 ff0000 9affaf 00eb63 21ef67 2ccb64 0e120f 000000 000000 000100 000000 3dff7d 2eff90 01a935 0fb23f 0f6a27 004210 2eff7c 1e6737 000000 000000 f5f5c6 e6e574 ffff8a ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff7b ffff7b ffff7c ffff7b ffff7c ffff7b ffff8b ffffaf .",
  ". ffffb3 ffff78 ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff76 ffffa9 c4a877 000000 40ff9c 00b83f 00db49 00f368 1cd262 1dbf50 14b246 1cbc4f 00b54a 00a542 0ac853 37ff9a 30dc73 00d76f 00dc53 26cd62 1fc858 2dff80 2b4627 000000 010000 2e2c2e 000000 1fba55 14c951 17b74a 26d862 00530f 08d14e 4fff91 000000 000000 000000 f4f5cc e9e56d ffff86 ffff79 ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff78 ffffb3 .",
  ". ffffa4 ffff78 ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff8a fffe91 000000 1cff7b 21d15f 1ec85f 1c903c 22cc5f 1cbd50 18ab46 18af4a 15b54f 0dbf55 00bf4f 00b944 00d856 0ee260 27d358 26ce5d 1fc354 23f565 1c792c 000000 000000 2c2826 030000 0f872c 15c450 1cd25d 21c959 17d051 4cffa5 000000 000000 000000 000000 faf9d3 f5f36c ffff81 ffff7c ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7b ffff7c ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff78 ffffa4 .",
  ". ffff95 ffff79 ffff7b ffff7b ffff7b ffff7c ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff74 ffffb7 539468 00c44a 28d160 0d993c 14a43f 1acb58 1ab84f 17ab46 18b34b 15b34c 1cba4f 27c959 31d05d 33cb5e 28c758 24cb59 26cd5b 1ec259 17c150 22c65e 000000 000000 2c2426 080000 109737 13bc47 0d9433 19dc5b 42ff9c 0b0505 000000 000000 000000 000000 e7e0dd ffff79 ffff7e ffff7c ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff79 ffff94 .",
  ". ffff87 ffff79 ffff7b ffff7b ffff7b ffff7c ffff7c ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff95 91fd73 00a441 27b750 0ea13b 23dd60 26d760 1abe55 1ab34b 19b84e 1dba51 19b94f 1cbc51 21c75a 2bcd5d 2ccb60 27c959 21cb59 19ba4e 0ea140 2df877 050000 000000 2e1829 080008 10a03b 1ecd59 0bb544 35ff95 131d17 040000 000000 000000 000000 000000 c4c6cb ffff82 ffff7c ffff7c ffff7c ffff7b ffff7c ffff7b ffff79 ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7b ffff7b ffff7b ffff85 .",
  "f9f577 ffff7c ffff7b ffff7b ffff7b ffff7b ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff79 ffff94 7bd85d 00a042 1c9e45 23b04e 31e66c 19bf51 057424 21b750 1cc656 1dbf53 1cbc51 19b94f 1db851 21c65a 21cd5a 24ce59 1ec659 13b045 14993b 24f971 092d08 000000 240118 050b0a 098b28 22f669 46ffa4 1c2317 010000 181710 000000 000000 000000 000000 a5a4a5 ffff8b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7b ffff79 ffff7b ffff7b ffff7b ffff79 ffff7b ffff7c ffff7c ffff79 ffff7b ffff7b ffff7c f9f577",
  "ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7b ffff79 ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff79 ffff8f adee7c 009135 1c9f40 086f26 127730 157d38 0d6330 057d33 1ad55d 1cbd53 1cc156 1dbc51 1ab84f 1cba50 1ec359 22c858 1ab44b 15a845 139a41 1cf56e 033812 000000 080000 1c8c42 38ff95 4effa4 000000 000000 211f1e 151310 000000 000000 090a06 000000 4c4b46 ffffb4 ffff74 ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff79 ffff7b ffff79 ffff79 ffff79 ffff7c ffff7b ffff79 ffff79 ffff7b ffff7b ffff7b",
  "ffff7b ffff7b ffff7b ffff7b ffff7c ffff79 ffff79 ffff79 ffff7b ffff7c ffff7b ffff7c ffff7c ffff7c ffff7c ffff7b ffff87 ffff8b 009432 0bad4a 009b40 00bf4f 00a542 0b8235 24b854 1ec350 22b44c 1db84c 1dbc53 1ab850 19b04b 19ae49 19b04a 18ab47 17a144 109741 26ef6e 123c22 000000 000000 49ff8f 3cfd74 000000 000000 000000 1c191a 171815 000000 000000 040804 000000 a0a374 ffffb8 ffff72 ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff78 ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b",
  "ffff7b ffff7b ffff7b ffff7b ffff7c ffff7b ffff7c ffff7b ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7b ffff7b ffffa1 00b05e 00c346 3bce6f 45e774 24f974 00ffa9 00ff8a 00ff7b 00ff78 03ff77 22c762 19b74f 17b34c 12ae47 18ad46 17a846 149f41 149440 28ee6f 053b1a 000000 000000 4cffa6 000000 000000 000000 000000 1d1c1c 191919 080805 000000 000000 000000 2d3030 ffffc9 ffff74 ffff7b ffff7c ffff7c ffff7c ffff7b ffff7b ffff78 ffff7b ffff7c ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b",
  "ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff76 ffffb8 000023 00ff72 e70000 f60000 b80000 7d3f1c 3da049 19b454 4a8c3f 793613 27c260 10c153 18b24b 15ae49 18af45 15a444 149c41 148d3f 27f56c 001403 000000 1e863d 58ffae 000000 000000 060803 000000 221f21 1c1c1c 0d0d0a 000000 000000 000000 000000 ffffd6 ffff76 ffff7c ffff7c ffff7c ffff7c ffff7b ffff79 ffff79 ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff79 ffff7b ffff7b",
  "ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7d ffff73 ffffd5 000000 00e96e 3fe763 db0000 c10000 bf0000 d50000 ff0000 ff0000 479c50 00ef60 1cb74e 18b34b 19ad49 18ad47 13a141 13963f 139b3d 37ee6d 000000 000000 3fff83 3aff91 000000 000000 151a17 000000 222221 18181a 14120f 000000 000000 000000 000000 ffffc6 ffff96 ffff7b ffff7c ffff7c ffff7c ffff7b ffff79 ffff7b ffff7b ffff7c ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff79 ffff7b ffff7b",
  "ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff79 ffff7b ffff7c ffff7c ffff78 ffffe9 000000 000000 2dffd6 ff0000 eb0000 e00000 ff0000 e40000 00ff7e 00ff81 1ebd50 1ec350 18b24a 18ab49 17a64e 129e40 149944 19c85a 29bc5d 000000 0a0004 36ff78 26ff78 000000 080000 262924 000000 1f211f 181817 191717 000000 000000 000000 000000 424549 ffffc8 ffff72 ffff7c ffff7c ffff7c ffff7c ffff7b ffff79 ffff79 ffff7b ffff7c ffff7b ffff7b ffff79 ffff7c ffff7b ffff7b ffff7b ffff7b",
  "ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7b ffff7b ffff7b ffff7c ffff79 ffff79 ffff7c ffff76 ffff96 ffffab 000000 000000 006c3f b76d2c f80000 ea0000 732d15 00ff94 00f86c 1fba55 21c35a 1ebe4f 17af49 15ad46 14aa47 1eb04c 0a8032 35f477 121a1c 000000 53a965 14e560 2dff74 002d05 080000 3c4237 000000 141413 1a1a1a 171815 000000 000000 000000 000000 000000 ffffdf ffff78 ffff7c ffff7c ffff7c ffff7c ffff7c ffff78 ffff78 ffff7b ffff7b ffff7b ffff79 ffff78 ffff79 ffff7b ffff7c ffff7b ffff7b",
  "ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffffad 403763 000000 2c282b 000000 00c362 00ff95 00ff78 00ff8b 05e05e 1fba51 22c654 21b951 13b44a 1ac14f 27c35e 14a441 0b6423 008222 44e778 000000 000000 4bdb69 0bd255 29ff74 10732d 000000 4e4f4a 000000 010100 1c1c17 181710 000000 000000 000000 000000 000000 d5d2a4 ffffae ffff72 ffff7d ffff7c ffff7b ffff7c ffff7c ffff7c ffff7b ffff7b ffff79 ffff78 ffff78 ffff79 ffff79 ffff7b ffff7b ffff7b",
  "ffff76 ffff7e ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7b ffff90 afa99e 22243c 000000 4c4c4a 000000 d27e81 3dff99 00d156 37d164 32d265 1fc65a 00b542 09f069 36ff80 14bd4b 0a6e27 046223 00450f 32fa7b 2b553f 000000 000000 49ba6a 12df58 19d558 1fb04b 000000 554c50 000000 000000 141413 090906 080805 000000 0a0d05 000000 000000 000000 ffffe4 ffff6f ffff7c ffff7c ffff7b ffff7b ffff7c ffff7c ffff7b ffff79 ffff78 ffff78 ffff79 ffff79 ffff78 ffff7b ffff80 ffff78",
  ". ffff81 ffff79 ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff77 ffff94 b0ad6e bdbed0 000000 000000 4f4e4b 000000 ffd382 f4ff9a 006d23 00b350 00a047 008330 46ff73 477944 000000 12692b 0b872e 004c13 10ad3f 3fff8b 000000 000000 000000 5ec379 1aee65 13be45 23e465 000000 4b3845 000000 000000 0e0e0b 080805 0b0f0d 000000 000000 0b0a0d 000000 000000 ffffc2 ffffaa ffff76 ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff79 ffff79 ffff79 ffff7b ffff85 .",
  ". ffff92 ffff79 ffff7b ffff7b ffff7b ffff79 ffff79 ffff7b ffff7c ffff7c ffff7c ffff7c ffff7b ffff8a e1df83 514a82 000000 14140d 10131e 000000 ffffd5 ffff97 88da63 0aae55 5fcb5d ffff76 fffffd 54002b 000000 000000 1aa347 128f3a 2dff85 32c268 000000 000000 000000 4aaf5f 1cf86f 10a944 33ff72 000000 24091c 000000 000000 000000 141412 080e09 010300 000000 181a1c 000000 000000 000014 ffffcd ffff77 ffff7d ffff7b ffff7c ffff7c ffff7c ffff7c ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff79 ffff90 .",
  ". ffffa1 ffff78 ffff7b ffff7b ffff7b ffff7b ffff79 ffff7c ffff7c ffff7c ffff7c ffff7c ffff7d ffff6d ffffc9 1a1737 000000 312e2d 000000 00000a ffffe9 ffff73 ffff94 ffff95 ffff92 ffff92 b0a487 87886f 000000 000000 1a7433 2eff8a 2eff81 0a3019 000000 000000 000000 1f6732 2cff80 0e9f40 2dff74 030000 120000 050905 000000 000000 141412 0b0f0b 0f100e 000000 000000 1d1d1f 000000 000000 f0efa9 ffffb4 ffff76 ffff7c ffff7b ffff7b ffff7c ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff7b ffff78 ffffa1 .",
  ". ffffb4 ffff78 ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff7b ffff7c ffff7c ffff7c ffff73 ffffa8 ffffa6 000000 000000 000000 ebdcaa ffffa3 ffff72 ffff78 ffff79 ffff79 fffa90 9f9f78 ffffa1 000000 000000 000000 3bff8f 29ff7c 000000 000000 000000 000000 014118 3aff88 10a541 21e668 0f5f2d 000000 221e23 000000 000000 000000 12140f 0d0d0a 14120e 000000 000000 000000 000000 000000 ffffdf ffff76 ffff7c ffff7b ffff7b ffff7c ffff7c ffff7b ffff7b ffff7b ffff7c ffff7b ffff7b ffff76 ffffb2 .",
  ". ffffb0 ffff81 ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff77 ffff9f ffffb8 000000 000000 26243f ffffdc ffff74 ffff79 ffff7b ffff79 ffff96 626358 b5b26d ffffff 000000 000000 000000 33bf59 37ff8c 000000 0b0000 000000 000000 000000 49ff9a 18bf4b 0ea846 2bff76 06280d 190003 000000 000000 000000 000000 12120f 12140b 1c1917 040000 000000 000000 000000 a1a073 ffffc8 ffff6f ffff7c ffff7c ffff7c ffff7b ffff7b ffff7b ffff7b ffff7b ffff79 ffff78 ffff7e ffffaf .",
  ". . ffff9c ffff79 ffff7b ffff7b ffff7b ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff7d ffff6a ffffda 3a3745 000000 000000 ffffb9 ffff87 ffff78 ffff7b ffff7b ffff72 ffffad 230d17 e09769 ffffea 004f37 22a150 196535 319144 33ff8d 000000 140004 000000 1e1418 000000 4bff86 22f668 18ae4a 14b744 27ff73 090000 000000 000000 0f0d0d 000000 000000 0b0b06 141310 222322 12120f 000000 000000 000000 ffffdf ffff8b ffff7b ffff7c ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff79 ffff77 ffff97 . .",
  ". . ffffb8 ffff78 ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff74 ffffe0 000000 000000 aba890 ffffbd ffff72 ffff7b ffff7c ffff7c ffff79 ffff8b fff99e 006d3b 00c73b 03f460 27ff71 2cff7b 26d85f 2cff83 000b00 2b000f 080b03 080606 000000 000e00 44ff95 14be4c 15a449 14da59 27e46a 000000 000000 000400 1e1a1c 000000 000000 000000 141814 272724 0f0f0d 000000 000000 000001 ffffe7 ffff76 ffff7c ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff79 ffff76 ffffb5 . .",
  ". . ffffc1 ffff80 ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7b ffff91 ffffa6 000000 000000 ffffe9 ffff77 ffff79 ffff7b ffff7c ffff7c ffff79 ffff90 7df069 00b74a 1cc859 1db84c 1db74c 1db750 18bc4c 1de75f 31ea72 0a0000 513346 000000 040005 000000 4af37d 21ff77 17ba4c 12ab44 27ff71 2b944e 000000 000000 0a0905 232621 000000 000000 000000 0a0906 242427 09060d 000000 000000 888573 ffffc1 ffff79 ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff79 ffff7c ffffbd . .",
  ". . . ffffa3 ffff79 ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff74 ffff9f d2cd9f 000000 424435 ffffb9 ffff71 ffff7c ffff7c ffff7c ffff7c ffff7b ffff8f 008b32 00be58 1dbe51 1cbe51 1cbe54 1cbd54 1dbf53 1eb951 2dff87 007829 060000 3b3c3f 000300 000000 000000 4aff97 19d656 18b94e 18ba49 3aff87 031f10 000000 000000 000000 181815 090906 000000 000000 000000 1e2124 000000 000000 000000 f9eec8 ffff86 ffff80 ffff7b ffff7c ffff7b ffff7b ffff7c ffff77 ffff9e . . .",
  ". . . ffffbf ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff94 999685 000000 adab7c ffffb0 ffff76 ffff7c ffff7c ffff7c ffff7c ffff7e ffff9b 009540 14bf4f 1dbe51 1cbe51 1dbd54 1dba54 1cbe53 2dd064 18dd5f 31fe74 000000 000000 221f1c 22211e 000000 194e22 3fff90 15b54f 12c34e 18ff4a 4cff9f 001000 000000 000000 000000 000000 000000 000000 000000 030505 0f1310 000000 000000 b2aeb0 a59f7e ffff87 ffff80 ffff7b ffff7b ffff7c ffff7c ffff76 ffffbc . . .",
  ". . . . ffff96 ffff79 ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff8a bab8b8 000000 a4a367 ffffaf ffff76 ffff7c ffff7c ffff7c ffff7b ffff91 d0f076 008836 22c254 1dbe53 1ebe54 1ebd54 1dbd53 1cbd53 1dc455 2dd56c 1dfe6a 56b764 000000 000000 000000 0b0000 000000 31ee64 2cff6e 36ff69 24be58 104153 2c2d81 000000 000000 0b0a05 000000 000000 000000 000000 000000 010000 000000 000000 000000 ffffda 59534e ffff8f ffff7b ffff7c ffff7c ffff7b ffff95 . . . .",
  ". . . . ffffc1 ffff77 ffff7b ffff7b ffff7b ffff7b ffff7b ffff7b ffff7c ffff7b ffff83 ffffdf 000000 080900 ffffbf ffff71 ffff7b ffff7c ffff7c ffff77 ffff97 7dd167 009638 21bd56 1aba51 1ebd53 1ebe54 1dbe54 1cbe51 1cbe4e 23c156 24e668 45ec73 285b3c 000000 000000 000000 000000 358d3f 2ed780 00003a 050041 000045 002b56 005188 000000 000d00 1c241f 000000 000000 000000 000000 000000 000000 000000 000000 ffffd6 ffffbe 8f8c6a ffff87 ffff7b ffff7c ffff7b ffffbf . . . .",
  ". . . . . ffff99 ffff79 ffff7b ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff73 ffffaa 67694c 292b71 ffff9c ffff7b ffff79 ffff7c ffff7c ffff79 ffff96 2eba5f 00a041 21b950 19b851 1dc154 1dbf54 1dbf53 1cbe51 1cbe50 1ab74a 1fe667 28cb5b 3c9c56 060000 000000 191818 000000 000000 170076 10004c 003050 003a4a 49084a e40058 ff0072 000000 000e00 233227 000000 000000 000000 050001 010000 000000 000000 878582 74777d a4a15a ffff8f ffff7b ffff78 ffff95 . . . . .",
  ". . . . . ffffc8 ffff7d ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff88 f4f483 595069 ffff91 ffff7b ffff79 ffff7c ffff7c ffff79 ffff9a 00a44c 00a544 1db750 1ab550 1fbe56 1dc254 1dbf54 1ebe54 1cbe53 1cb851 12c650 26f45d 35f462 190004 000000 1d1e1d 000000 000000 154277 003b46 001e45 ff0040 ff0038 f80032 ff0044 ff0068 000000 000000 262d27 131513 010100 000000 000000 000000 000000 000000 ffffc9 ffff8c ffff79 ffff7c ffffa5 ffffe4 . . . . .",
  ". . . . . . ffffb0 ffff77 ffff7c ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff77 ffff92 cbbe6a ffff83 ffff7b ffff7b ffff7c ffff7c ffff79 ffff9a 008f3a 00ae46 1eb34e 14b244 18b045 1cc259 1cbe53 1cb753 1abc51 1eee55 2cff5d 2eea74 123a4c 310a15 000000 000000 000000 001f3b 003d64 5e0040 ff003c fe003b c3003a bd003b b9003a e20045 ff006e 000000 000000 0b1710 272d26 1e211c 1a1815 030300 000000 000000 ffffdc ffff7e ffff8c ffffbf dcdf7d . . . . . .",
  ". . . . . . . ffff90 ffff79 ffff7b ffff7b ffff7c ffff7c ffff7c ffff7b ffff7c ffff7c ffff7d ffff7b ffff7b ffff7c ffff7c ffff7c ffff7e ffff8d 008336 05ae4a 12f051 0ab036 08df40 17f356 1ab951 22f156 31ff62 27d64f 0d3149 010074 080015 120900 000000 000000 001e29 004576 a60042 ff0033 d2003b bc003b be003b bd003b bf003b ba003a df0040 ff0068 280000 000000 000000 0e0f0b 262721 474746 000000 000000 ffffda ffff9e ffffb9 000004 . . . . . . .",
  ". . . . . . . ffffcc ffff7e ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff7c ffff79 ffff7b ffff7b ffff7b ffff81 ffff95 00772e 0bef45 17fe55 380054 31035e 23ff5e 24ff60 21dd50 103541 030053 190083 000024 000000 000000 010000 002849 004169 d10045 ff003d b7003b bc003b be003b bf003b be003a be003b bd003c d2003b ff0040 ff007c 310000 000000 000000 000000 221f1d 3d403b 000000 9f9e68 fffffe 00000b 000000 . . . . . . .",
  ". . . . . . . . ffffc3 ffff7b ffff7c ffff7c ffff7c ffff79 ffff7b ffff7c ffff7c ffff7c ffff7c ffff7b ffff7b ffff7c ffff7b ffff83 ffff99 00be28 1ef553 31005e 50006a 580067 3d095a 0d6a4e 000041 080049 091742 000000 000000 000000 1f2249 004079 003769 da0041 ff0031 b7003b b9003c bc003b cd003b be003b b8003b bd003b d8003b ff0040 440b41 002e51 223c7e 001230 030000 000000 000000 272424 000000 454040 e6e1a8 000000 . . . . . . . .",
  ". . . . . . . . . ffffb8 ffff77 ffff7c ffff7c ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7c ffff7c ffff7b ffff78 ffff8b dbff76 00cc33 4e0063 540068 3c1562 121e50 000442 050045 151851 0d274c 09183a 121f49 1a3073 183273 003a67 00304e fd003d ff003b b8003b ba003b b9003c be003b c2003b b5003b ba003c c2003a ff0033 290e4b 003f47 00244f 061f54 0f0077 00001e 190000 000000 000000 000000 ffffc9 ffff9b . . . . . . . . .",
  ". . . . . . . . . . ffffab ffff77 ffff7c ffff7c ffff7b ffff7b ffff7b ffff7c ffff7c ffff7c ffff7b ffff7b ffff6a ffff92 e1ff90 00003f 470060 14214a 001c41 03214a 0e264a 0e274a 0b1d49 0d1d49 172350 132455 002d50 003749 181450 ff003d ff003b b8003b ba003b b8003b c6003b bc003b a9003b bf003b ba003b ff0035 a80047 003d4f 0f1f4a 10194a 00003a 13724e 3dff92 149149 120000 010000 000000 ffffd0 . . . . . . . . . .",
  ". . . . . . . . . . . ffffb0 ffff78 ffff7c ffff7c ffff7b ffff7c ffff7c ffff79 ffff79 ffff79 ffff72 ffff91 ffffb0 00002e 000046 002846 001d41 0f1d4a 101d4a 141d4a 181d4a 121c49 012247 003049 003354 002242 c30040 ff003d e9003c bd003d b9003b b0003b c4003b ba003b ae003b bc003b bd003b bf003a ff003d 001749 002e4c 15224a 010040 15734a 2eff5f 15dd47 35ff96 2da65d 000000 000000 . . . . . . . . . . .",
  ". . . . . . . . . . . . ffffb3 ffff79 ffff7d ffff79 ffff79 ffff79 ffff79 ffff79 ffff7b ffff7e ffffa5 000027 000031 0d2b49 131c49 0b1f4a 00264c 002d4a 00304c 00304b 00384e 00364c 0f1545 ad0042 ff003c ff003c c8003b bd003b b3003b b5003b c3003a b9003a a6003b b9003b c1003b bc003b ef0037 d50040 00304e 082949 0f0049 000040 32ff5f 22dc5e 28d163 28dd63 44ffa5 033710 . . . . . . . . . . . .",
  ". . . . . . . . . . . . . ffffbf ffff7d ffff78 ffff79 ffff79 ffff7b ffff7c ffff77 ffff97 bebd77 000010 173054 002647 003347 00384e 002c49 001f4a 1f1445 4a063c 7e0041 df0038 ff003c ff003b d2003b b8003c b4003c af003b b7003b c2003b b7003b a9003b b9003b c7003b bd003b b5003b ff0035 790045 002e49 17214e 00003f 26be54 26ff5d 2dd26d 1ab951 0bbd45 19ff78 . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . ffffcb ffff8f ffff77 ffff7e ffff7c ffff7c ffff77 ffff9a bcb773 000024 003747 001d44 620340 b40049 ff003a ff003d ff003c ff003c ff003b e60036 bf003a b8003b b5003c b0003c b7003b b9003b c8003b b5003c a3003b c6003b c7003b c4003b b5003b b7003b ff003a 23134a 002c4a 10104a 080041 33ff6d 1cd151 21ab54 0ed34b 2dff7b . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . ffffb3 ffff7b ffff78 ffff7b ffff79 ffff90 8dbc72 000026 cb0044 ff003f ff003b f90037 d8003b c9003a c1003b ba003b ba003b b7003b bc003c b9003c b9003c c1003b c6003a c2003b b4003b aa003b b9003b c8003b c2003b bc003b ae003b cc003b ff0038 002345 002c50 0e044a 09004b 27ff59 0fbf4a 19ff5f . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . ffffc8 ffff9b ffff76 ffff78 ffff96 b4dd81 960012 ff003f c4003b b9003b ba003b bc003b ba003b ba003b c1003b bd003b bd003b bd003b be003b be003b cb003b c8003b b2003c a4003c b8003b c8003b be003a c2003a b2003b b2003b e10037 fa003f 002c4f 00294e 0f004a 000037 1eff60 29ff76 . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . . . ffffc2 ffff99 ffff87 ffff97 9b0006 c1003d bd003b c1003b bf003b b8003b ae003b b8003b bd003c bd003c be003b be003b be003b be003b c8003b b2003c 9c003b c1003d c1003a bd003b c6003a c3003a a6003b ba003a fa003b d00042 00324a 0b274b 00004f 129068 . . . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . . . . . ffffbf ffffd7 a8001d b0002c ba003b bc003b b4003b b4003d bf003b c1003b bd003b bd003b bd003b be003b be003b c6003b b4003c a4003c ba003c cb003b bd003b be003b c6003c b3003b b7003b b9003b ff0037 7b004b 002d5a 1a316e . . . . . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . . . . . . . ffb09b ff0037 ff0046 ce003d b9003b b9003b ba003b ba003b bd003b bd003b be003b be003b c3003b b2003b a5003c b8003b cd003c bd003b ba003b bd003b ad003b a8003a dc003a ff0040 ff0054 4f246d . . . . . . . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . . . . . . . . . . ff0058 ff0050 ff0044 f3003b d8003b cb003c be003b bf003b c2003c b8003c a6003b b7003b bf003b bd003b c7003b d6003b ec003f fe0044 ff004e ff0059 . . . . . . . . . . . . . . . . . . . . . . . . . .",
  ". . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . b70038 bc0038 c1003b ba003d aa003c b8003b c2003b be003b c3003b b8003a . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .",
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

  // Monochrome phosphor look: yellow backdrop -> near-black, everything else -> green ramp by brightness.
  const recolor = (hex) => {
    const r = parseInt(hex.slice(0, 2), 16), g = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
    const hx = (n) => Math.round(n).toString(16).padStart(2, "0");
    if (r > 170 && g > 170 && b < 170) return "0c3a26"; // backdrop
    let l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    l = Math.min(1, Math.max(0, (l - 0.05) / 0.55));
     // stretch contrast
    l = Math.pow(l, 0.9);
    // dark green -> bright phosphor green, with a hint of cyan in the highlights
    return hx(l * l * 60) + hx(40 + l * 215) + hx(22 + l * 134 + l * l * 20);
  };

  const N = PIXELS.length, CELL = (R * 2) / N;
  const ox = cx - (N * CELL) / 2, oy = cy - (N * CELL) / 2;
  const rects = [];
  PIXELS.forEach((row, y) =>
    row.forEach((c, x) => {
      if (c === ".") return;
      rects.push(
        `<rect x="${(ox + x * CELL + 0.15).toFixed(2)}" y="${(oy + y * CELL + 0.15).toFixed(2)}" width="${(CELL - 0.2).toFixed(2)}" height="${(CELL - 0.2).toFixed(2)}" fill="#${recolor(c)}"/>`
      );
    })
  );
  const avatar = `<circle cx="${cx}" cy="${cy}" r="${R + 2}" fill="#04100b"/>
  <g>${rects.join("")}</g>`;

  // crosshair ticks around the avatar
  const ticks = [0, 90, 180, 270]
    .map((a) => {
      const rad = (a * Math.PI) / 180;
      const x1 = cx + Math.cos(rad) * (R + 14), y1 = cy + Math.sin(rad) * (R + 14);
      const x2 = cx + Math.cos(rad) * (R + 34), y2 = cy + Math.sin(rad) * (R + 34);
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#00ff9c" stroke-width="2"/>`;
    })
    .join("");

  const stats = [
    ["REPOSITORIES", d.repos, "#00ff9c"],
    ["CONTRIBUTIONS", d.contributions, "#22d3ee"],
  ];
  const statSvg = stats
    .map(([label, val, color], i) => {
      const x = 48 + i * 260;
      return `
      <text x="${x}" y="356" class="label"><tspan fill="${color}">[</tspan> ${label} <tspan fill="${color}">]</tspan></text>
      <text x="${x}" y="398" class="num" fill="${color}" filter="url(#glowText)">${esc(val)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(PROFILE.name)} GitHub profile card">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#03070a"/>
      <stop offset="1" stop-color="#06150f"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#00ff9c" stop-opacity="0.22"/>
      <stop offset="0.65" stop-color="#22d3ee" stop-opacity="0.06"/>
      <stop offset="1" stop-color="#22d3ee" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M24 0H0V24" fill="none" stroke="#00ff9c" stroke-opacity="0.045"/>
    </pattern>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1.4" fill="#000" fill-opacity="0.28"/>
    </pattern>
    <filter id="glowText" x="-20%" y="-40%" width="140%" height="180%">
      <feGaussianBlur stdDeviation="3" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <style>
      text { font-family: 'SF Mono','Fira Code',Consolas,'Courier New',monospace; }
      .tiny  { font-size: 11px; letter-spacing: 2px; fill: #4f7a68; }
      .prompt{ font-size: 13px; letter-spacing: 1px; fill: #00ff9c; }
      .name  { font-size: 70px; font-weight: 700; fill: #00ff9c; }
      .sub   { font-size: 17px; font-weight: 600; fill: #d7fbe9; }
      .stack { font-size: 13px; fill: #22d3ee; }
      .dim   { font-size: 13px; fill: #5f8a7a; }
      .label { font-size: 10px; letter-spacing: 3px; fill: #5f8a7a; }
      .num   { font-size: 34px; font-weight: 700; }
      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes spinr { to { transform: rotate(-360deg); } }
      @keyframes blink { 0%,49% { opacity: 1 } 50%,100% { opacity: 0 } }
      .ring  { transform-origin: ${cx}px ${cy}px; animation: spin 40s linear infinite; }
      .ring2 { transform-origin: ${cx}px ${cy}px; animation: spinr 25s linear infinite; }
      .cursor{ animation: blink 1.1s steps(1) infinite; }
    </style>
  </defs>

  <rect width="${W}" height="${H}" rx="14" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" rx="14" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" rx="14" fill="url(#scan)" opacity="0.5"/>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="#00ff9c" stroke-opacity="0.25"/>

  <!-- corner brackets -->
  <g stroke="#00ff9c" stroke-width="2" fill="none">
    <path d="M14 38V14H38"/><path d="M${W - 38} 14H${W - 14}V38"/>
    <path d="M14 ${H - 38}V${H - 14}H38"/><path d="M${W - 38} ${H - 14}H${W - 14}V${H - 38}"/>
  </g>

  <text x="48" y="48" class="tiny">root@${esc(USER)}:~$ ./profile</text>
  <text x="${W - 48}" y="${H - 20}" text-anchor="end" class="tiny">[ CONNECTION SECURE ]</text>

  <text x="48" y="108" class="prompt">&gt; whoami</text>
  <text x="46" y="182" class="name" filter="url(#glowText)">${esc(PROFILE.name)}</text>

  <text x="48" y="226" class="sub">${esc(PROFILE.tagline)}</text>
  <text x="48" y="252" class="stack">// ${esc(PROFILE.stack)}</text>
  <text x="48" y="276" class="dim">// ${esc(PROFILE.location)}</text>

  <text x="48" y="312" class="prompt">$ <tspan class="cursor">█</tspan></text>

  <circle cx="${cx}" cy="${cy}" r="${R + 70}" fill="url(#glow)"/>
  <g class="ring2">
    <circle cx="${cx}" cy="${cy}" r="${R + 14}" fill="none" stroke="#22d3ee" stroke-width="1.5" stroke-dasharray="3 9" stroke-opacity="0.7"/>
  </g>
  <g class="ring">
    <circle cx="${cx}" cy="${cy}" r="${R + 26}" fill="none" stroke="#00ff9c" stroke-width="2" stroke-dasharray="70 30 6 30" stroke-linecap="round"/>
  </g>
  ${ticks}
  ${avatar}
  <circle cx="${cx}" cy="${cy}" r="${R + 2}" fill="none" stroke="#00ff9c" stroke-opacity="0.8" stroke-width="1.5"/>

  <line x1="48" y1="330" x2="${W - 48}" y2="330" stroke="#00ff9c" stroke-opacity="0.2"/>
  ${statSvg}
</svg>
`;
}

const data = await loadData();
fs.mkdirSync("assets", { recursive: true });
fs.writeFileSync("assets/profile-card.svg", render(data));
console.log("Wrote assets/profile-card.svg", data);
