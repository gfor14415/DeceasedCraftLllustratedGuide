/* 武备展示台 — lazy offline bundles and model readers. */
(()=>{
'use strict';
const T=window.THREE,CS=window.CreatureStudio,DATA=window.WZArmsData=Object.create(null);
const INDEX={"guns/bf1:chauchat":"guns_70a0cf172627","guns/bf1:de_lisle":"guns_e0efba791e2e","guns/bf1:ef46":"guns_3b2f70891460","guns/bf1:f_faust":"guns_8929028ed187","guns/bf1:handgun":"guns_75661f94be54","guns/bf1:kolibri":"guns_99dcb0634887","guns/bf1:lewis":"guns_2d3561fe6edc","guns/bf1:liu":"guns_2d487f7ace36","guns/bf1:lunge_mine":"guns_76c4beb1d712","guns/bf1:m1916":"guns_161cfe079aa4","guns/bf1:m2_2":"guns_3bb218ce1c02","guns/bf1:man_m95":"guns_51fbce67840e","guns/bf1:martini":"guns_6255b65f443d","guns/bf1:mg0815":"guns_8368c708771f","guns/bf1:mg42":"guns_13798946fbb1","guns/bf1:mhgl":"guns_095609954fb5","guns/bf1:model10":"guns_30e16f43beb6","guns/bf1:obrez":"guns_d2cbe7c964ea","guns/bf1:rorsch_mk4":"guns_c3744cb05e76","guns/bf1:rsc1917":"guns_f9bbf18b6847","guns/bf1:sjogren":"guns_f646223e4c03","guns/bf1:smg0818":"guns_150f6c9f0d4f","guns/bf1:sw_model3":"guns_d4380404e619","guns/bf1:syringe":"guns_7c43c0695b09","guns/bf1:tg1918":"guns_62255c3ded44","guns/bf1:vg15":"guns_842592bfab9a","guns/bf1:vp1915":"guns_1830aac8167a","guns/bf1:welrod":"guns_d58fd341fa2b","guns/bf1:wex":"guns_dfc10bf93bea","guns/bf1:zk383":"guns_00ec04f2de91","guns/gz:1st_vector45acp":"guns_1759e6733a58","guns/gz:arx200_nero":"guns_f10f2630ce6f","guns/gz:auga3cqc":"guns_53244f444695","guns/gz:aug_9mm":"guns_5498f78b36a4","guns/gz:black_market_akm":"guns_1370bde09b9d","guns/gz:black_market_rpk74":"guns_defda8598421","guns/gz:cargo_terminal":"guns_e078f0db377b","guns/gz:classic_m1a":"guns_9f7861011b5c","guns/gz:classic_rpk74":"guns_87b0cc1e6e49","guns/gz:custom_p416_g3":"guns_cdd24f679641","guns/gz:enhanced_pp19":"guns_ad752b7123d1","guns/gz:lightweight_m4":"guns_5aaa6135e72d","guns/gz:lvoa_c":"guns_baec5774500a","guns/gz:m16a2":"guns_bdf04c7c2a37","guns/gz:m4_exotic_t1":"guns_bb9d8b372ddb","guns/gz:m4_exotic_t2":"guns_bc748b2d1d66","guns/gz:m700_carbon":"guns_f09217e70b54","guns/gz:military_ak74":"guns_38eee258322c","guns/gz:military_p416":"guns_a17edaf93925","guns/gz:mp5a2":"guns_13b44a8795bb","guns/gz:mp5st":"guns_7b6d06f0be83","guns/gz:navy_mp5n":"guns_88d9883f1bfa","guns/gz:patriots":"guns_4a72549f9d2f","guns/gz:police_m4":"guns_78eeac0afff7","guns/gz:pp19":"guns_659cd8f89379","guns/gz:pp19_01":"guns_00a7ea7e0491","guns/gz:sasg_12":"guns_748559f1363d","guns/gz:t5smg":"guns_9c602654f067","guns/gz:t81lmg":"guns_f2b1d558f15c","guns/gz:t81s":"guns_9ebb7e5e800b","guns/gz:t97nsrg3":"guns_9c57d058b0c0","guns/gz:tactical_pp19_01":"guns_3419f8b1fae3","guns/gz:tactical_sasg_12k":"guns_3494c3551860","guns/gz:tactical_t81s":"guns_77a0f6d3ce50","guns/rebel:92g":"guns_f39b05e46e49","guns/rebel:asr":"guns_61358d90c6e9","guns/rebel:bq01":"guns_c7eb290d55a3","guns/rebel:c23":"guns_8634d136fe6a","guns/rebel:csg19b":"guns_3bca2bed3fe9","guns/rebel:fmc":"guns_29cf180ce732","guns/rebel:hsp":"guns_fad3b11d450d","guns/rebel:lpm2020":"guns_fe005206bbb4","guns/rebel:lss":"guns_74f89d319cdd","guns/rebel:mta":"guns_87dae3f8610a","guns/rebel:rs1":"guns_bd76a31c9b52","guns/rebel:rs1mahe":"guns_ffaef7d9816c","guns/rebel:t70th":"guns_0121d42cee12","guns/suffuse:aiyasinrpg":"guns_433f599be074","guns/suffuse:aks74u":"guns_839038faa47a","guns/suffuse:an94":"guns_232dcd01b21b","guns/suffuse:ar57":"guns_c6ac33fb221b","guns/suffuse:ash12":"guns_c44eafe41a77","guns/suffuse:aw50":"guns_7f8497785467","guns/suffuse:axmc":"guns_349ced772f60","guns/suffuse:axsr":"guns_5ea63397cca4","guns/suffuse:dvl10":"guns_a92e30454635","guns/suffuse:gepardpdw":"guns_2930b1ab53ba","guns/suffuse:gm6":"guns_b443f58fc61c","guns/suffuse:kacpdw":"guns_980b158140a1","guns/suffuse:ks23m":"guns_2ded40b807d7","guns/suffuse:lifecard":"guns_d713926eb6d6","guns/suffuse:m1895":"guns_59d2097ee9de","guns/suffuse:m200":"guns_626e5386b936","guns/suffuse:m203":"guns_a322e220f937","guns/suffuse:m79":"guns_dd4208510a5c","guns/suffuse:mas38":"guns_5cefe56df6f8","guns/suffuse:mpdr":"guns_91b447ef12ef","guns/suffuse:n4":"guns_bee4f0a5ecf6","guns/suffuse:np762":"guns_eaf98d76bd59","guns/suffuse:pf98a":"guns_736dcf96d15e","guns/suffuse:pkp":"guns_df9506d9d94a","guns/suffuse:pp19":"guns_cd5e62211743","guns/suffuse:python":"guns_5a5354f44bf1","guns/suffuse:qbu191":"guns_c9936cc8f134","guns/suffuse:qbz191":"guns_1cccbc604f3a","guns/suffuse:qbz192":"guns_c62ba51b6f82","guns/suffuse:qbz951":"guns_7836ccc8cf5a","guns/suffuse:qbz951s":"guns_ee90bba2923c","guns/suffuse:qlu11":"guns_0db8a56c027f","guns/suffuse:rm277":"guns_1c68c20c1a68","guns/suffuse:saddam_golden_ak":"guns_1aec3c42c1ab","guns/suffuse:spas12":"guns_bb03b79ed1a0","guns/suffuse:svd":"guns_1f92b671a7aa","guns/suffuse:tec9":"guns_f42e1263056c","guns/suffuse:trapper50cal":"guns_f8dfdfa3dc59","guns/suffuse:tt33":"guns_ec4f2c4fb362","guns/suffuse:tti2011":"guns_a4ce907a2ced","guns/suffuse:ump45":"guns_daf86a28acbc","guns/suffuse:usp45":"guns_da22e9af3bad","guns/suffuse:usp45_black":"guns_8813426307f4","guns/suffuse:viper2011":"guns_5815044e326e","guns/suffuse:webley1913":"guns_4a025359600f","guns/suffuse:xm7":"guns_f213a5c71d4d","guns/tacz:aa12":"guns_c930d4040ba6","guns/tacz:ai_awp":"guns_7843b572d146","guns/tacz:ak47":"guns_5f60ce8f0b42","guns/tacz:aug":"guns_18fa39535bb7","guns/tacz:b93r":"guns_b9b4424f7df7","guns/tacz:cz75":"guns_886e155b3e81","guns/tacz:db_long":"guns_21ca193a5b69","guns/tacz:db_short":"guns_23bbe7353483","guns/tacz:deagle":"guns_f1c634f36d61","guns/tacz:deagle_golden":"guns_8b9c4f9ab504","guns/tacz:fn_evolys":"guns_1255e0afd120","guns/tacz:fn_fal":"guns_87a6810341e1","guns/tacz:g36k":"guns_95d4e5a39972","guns/tacz:glock_17":"guns_41ee40e98ee9","guns/tacz:hk416d":"guns_ed1527a6d1ff","guns/tacz:hk_g3":"guns_bb08ca2ee5d8","guns/tacz:hk_mk23":"guns_06c72676c31d","guns/tacz:hk_mp5a5":"guns_9010997f885d","guns/tacz:kar98":"guns_702ccbbd2097","guns/tacz:lonetrail":"guns_b5012ed20b27","guns/tacz:m1014":"guns_78297d9214ef","guns/tacz:m107":"guns_7c280128bad9","guns/tacz:m16a1":"guns_2cf6b101c5f3","guns/tacz:m16a4":"guns_2404df10ee15","guns/tacz:m1911":"guns_514dbba37948","guns/tacz:m249":"guns_507342bce007","guns/tacz:m320":"guns_46782bdcd1cf","guns/tacz:m4a1":"guns_bfb7cb82b7b1","guns/tacz:m700":"guns_f9818c0802ee","guns/tacz:m870":"guns_64822728b651","guns/tacz:m95":"guns_d6c2da132661","guns/tacz:m9a4":"guns_8a2faf5207e8","guns/tacz:minigun":"guns_af829b9d1088","guns/tacz:mk14":"guns_4ea66bf2bb0c","guns/tacz:p320":"guns_da14db1ebcf7","guns/tacz:p90":"guns_599b75a90d81","guns/tacz:qbz_191":"guns_e7b8358a1caa","guns/tacz:qbz_95":"guns_29c1c29ffe0f","guns/tacz:rhino357":"guns_1614c8298311","guns/tacz:rpg7":"guns_894c2ffb294a","guns/tacz:rpk":"guns_c3e10aa9e145","guns/tacz:scar_h":"guns_06c9b48fa6f7","guns/tacz:scar_l":"guns_282465bc47e0","guns/tacz:sks_tactical":"guns_85f8e3cf7f6b","guns/tacz:spas_12":"guns_f0dbfde419b5","guns/tacz:spr15hb":"guns_fe04e95c4a8c","guns/tacz:springfield1873":"guns_3d65c600e47d","guns/tacz:taurus500":"guns_214bb1d5129a","guns/tacz:taurus943":"guns_032c9bb9127f","guns/tacz:timeless50":"guns_f75013bbc57c","guns/tacz:type_81":"guns_4358b939a67c","guns/tacz:ump45":"guns_153fb7f763c0","guns/tacz:uzi":"guns_dcf3174ffba9","guns/tacz:vector45":"guns_854e83154aba","guns/tacz:ak12":"guns_cb65400d493e","guns/tacz:ak74m":"guns_dc1e62ac9da8","guns/tacz:hcar":"guns_d095ebef539a","guns/tacz:hk_mp7a1":"guns_0bc504df1cc8","guns/tacz:hm50b":"guns_9d6666af4c4c","guns/tacz:m1866":"guns_05bded887d79","guns/tacz:m1897":"guns_d1b9e6ad05a5","guns/tacz:mcx_spear_lt":"guns_759c82073b6d","guns/tacz:mk18":"guns_7db9b9a7ba8a","guns/tacz:mrad":"guns_1a4773071d45","guns/tacz:pkm":"guns_4150adee2ffe","guns/tacz:qr_24":"guns_70ed9087da08","guns/tacz:scar_mk20":"guns_991d02d892cf","guns/tacz:svd":"guns_af2f463bd227","guns/tacz:tec_9":"guns_ed721dc43bdf","guns/tacz:urgi":"guns_027bccdf7646","armor/anarchist":"armor_c178cb8a8187","armor/fighter":"armor_856c501f9841","armor/forestguard":"armor_b1c296250010","armor/hunting":"armor_cae56215a804","armor/nurse":"armor_285f9a003f67","armor/ghillie":"armor_f395fb57fb18","armor/metal":"armor_4963bb059132","armor/army_general":"armor_e91a418ad8df","armor/construction":"armor_535ae678fd33","armor/firefighter":"armor_2f1b0289a8fc","armor/football":"armor_2d27b62c597e","armor/police":"armor_ee848a3b5b3f","armor/police_royal_canada":"armor_dc284c6dc9b0","armor/jetpack_andesite":"armor_a8f9dd382274","armor/army_national":"armor_6d8565252049","armor/army_un":"armor_1744b7c52333","armor/hazmat":"armor_73a39e571338","armor/military_riot":"armor_c78a0769b80d","armor/military_urban":"armor_6ea40231bd96","armor/jetpack_brass":"armor_b16015346de3","armor/biohazard":"armor_ea773b2875c1","armor/bomb_squad":"armor_d4513fb36b36","armor/juggernaut":"armor_5d1162f31629","armor/soldier":"armor_5a58d848204b","armor/spec_ops":"armor_d1426075caeb","armor/swat":"armor_12cd2d5cbcb5","armor/swat_riot":"armor_60d2b3837880","armor/jetpack_netherite":"armor_8a99fc7094fb","armor/flesh_armor":"armor_58f3926a6a6a","armor/living_armor":"armor_2a4e6673a2fb","armor/plated_armor":"armor_b5a2e05bb288","melee/13EBB92B23E58EBD":"melee_5fb381657fdc","melee/183267DBC4A180CD":"melee_a8ff1bfc5843","melee/5C659A0397FC0F82":"melee_55191e9b70e7","melee/28880739768D48EE":"melee_2fbf2547b0dc","melee/65717F664B4278C4":"melee_d9a1192fcbf4","melee/363EFCCC83AEDA3E":"melee_19e28c58728f","melee/092ED09FD47BE3B9":"melee_245000026602","melee/2DB7464FA9892C45":"melee_a538c38112e5","melee/melee_minecraft_wooden_axe":"melee_cbefbc3a5494","melee/6376A83BD026A3AF":"melee_0d12aba36e3f","melee/6732EB9B29730499":"melee_81e487b0fd1e","melee/61558A2FE2B0FBCE":"melee_2e52e0f12dc7","melee/2C9444023C6BF118":"melee_246e47165fa9","melee/29FCE470507ECE19":"melee_33753c5ea97f","melee/6E57AACCA4FC3FB2":"melee_4f019cdab9e7","melee/43168C8BA4DB4F05":"melee_2ebf2380bfd0","melee/10663509C13528D1":"melee_c901f8586723","melee/73908836C88E6620":"melee_dbd3c66cbf7e","melee/632B21408CFFC4A3":"melee_56c7d493a569","melee/0FC9B5621AE56EA4":"melee_43a12f4e12d5","melee/14AF963DB5FC5D40":"melee_fae0aaca1c58","melee/61BC924DF168AD61":"melee_25f0ea74e33c","melee/2356D199A8A054D9":"melee_dda5a7211827","melee/33536502B16212E2":"melee_1f49dfeb0d5d","melee/6533E9F60BC1CE2E":"melee_6ad8df315044","melee/08189AB979628BFF":"melee_ba567a141aa6","melee/3ACE928AF456EC6B":"melee_c88dc3890708","melee/0109D898E3779C86":"melee_6e3e376fe6cc","melee/28ED70E36E6B3607":"melee_803242ae74ce","melee/74CD77C0BABE27F5":"melee_63b904bb6847","melee/0D3207A347D4E47F":"melee_d9fd0df19d63","melee/2C0F53E0484B4F02":"melee_66c7f4a0ef61","melee/0E4D5355C6942BB8":"melee_5071fb9d0531","melee/2D596031149F2CEA":"melee_42f0c1c2c642","melee/75B8E15C4B8017D2":"melee_a9c5d58751b6","melee/13567C8CF7DC4902":"melee_253049793033","melee/35F4BA677FB593A7":"melee_c692bcec234a","melee/7F7C3DD7A8635405":"melee_46634c434a34","melee/1858275757EB04B9":"melee_c72d8732c853","melee/5BBC580C740F887F":"melee_75c773bb11e4","melee/75AD101633BDBBB7":"melee_aa22a67a50da","melee/5DAA19980E1D8E58":"melee_bbdf63a0e642","melee/5E83CA0257EEB2C7":"melee_448872a707ba","melee/3198554BAD023A07":"melee_75d6f86af787","melee/3517D6502AFA8500":"melee_ec1bab569088","melee/03A6AA81994A9705":"melee_edc635739b1e","melee/melee_apocalypsenow_survival_axe":"melee_acba28e70750","melee/5C788C54E4008638":"melee_f76466f2a632","melee/7945ED2288D876E7":"melee_08e14f0d9638","melee/5C87F536B58B0F1D":"melee_d475967d5db6","melee/123BDA99B0EC88B4":"melee_eab6590188c0","melee/282D5F3F1EA5AC71":"melee_8cb04caaac1a","melee/70F1918CCE33518C":"melee_738ea27c1d86","melee/0269DE168CDBF6A3":"melee_e6880bc16412","melee/47A47D823B1DD9AB":"melee_e2ba31df15ae","melee/4D7E0618303A4E89":"melee_b3cf880fab49","melee/0F1D2A9872A03065":"melee_8a5a6ecbb846","melee/782B4F8E5E6FFE54":"melee_d389434e171d","melee/577ED79C294255A5":"melee_6b79e0d1dc0c","melee/4477C78CA4491727":"melee_9a020ac86610","melee/0B7560FE915B3570":"melee_7c9811c4b3db","melee/4ECE7B9349066487":"melee_27b93be651f0","melee/09FC9C8A47D40600":"melee_08af4dd52981","melee/7510AB2DB3D00C46":"melee_f1b45c21a2de","melee/2A465560936260EE":"melee_348cbb84689e","melee/4915C56633CCE0BA":"melee_e971078112c5","melee/melee_item_scrapper_scrapping_hammer":"melee_bd066c24bdb9","melee/112500DCBB677219":"melee_5922886969c7","melee/1A9BAE32799D894E":"melee_114145f6cab3","melee/7241938CC92EECEB":"melee_1f57272ecd50","melee/3DAB484E48927A14":"melee_9d90103fe2b1","melee/15EBA8E51FC113D7":"melee_d570e7436689","melee/23633D9DF51ABE30":"melee_75f01abfa95c","melee/5894440E4840FB3B":"melee_18c8f2bee1e9","melee/48DA56E64A818578":"melee_d811e3235f10","melee/68249DAD597FE953":"melee_1fdf015a4e95","melee/661042C0A919825B":"melee_34a81c548a17","melee/2118C8B0D7FC6E0E":"melee_e870b04b6818","melee/1192021AC420028D":"melee_9dd9bb05f2a6","melee/272F7583A8CB14E4":"melee_286b869f4316","melee/0752E4B2217F8F8F":"melee_a07ff4657f1d","melee/052F6F88C5572A01":"melee_8741440e901a","melee/00D2EF9FAE6171BF":"melee_1990ff5ed491","melee/349932DD2A1B85A8":"melee_80d7ac34c25d","melee/53B25BC11C9EA924":"melee_69cf03f61704","melee/2C074C1A38BC18E3":"melee_68ffff4856d8","melee/7F0C0916E3B5921E":"melee_1784c74043f2","melee/57682FA5658CE44E":"melee_f7bae6bd68eb","melee/65DC8E58E2F1DB7B":"melee_db033c526bf5","melee/614648C6417AB444":"melee_29ec4340a237","melee/68C8E117C45B044E":"melee_c047f72482a6","melee/31358B66063D2BC3":"melee_3cb40585a51e","melee/3687E936ED24CE3D":"melee_92b3674e2a79","melee/291EF8C0E85B56B8":"melee_132ac6e32ddd","melee/28A162C6BD18FD6E":"melee_4e8ec6522c45","melee/00F4182E122E8221":"melee_a5de8bc7445f","melee/772674D07B28F069":"melee_3fb4e63d67ab","melee/7325A4C4695454E3":"melee_3c2e5b6b57f7","melee/7A7B34AAF8BC3F25":"melee_cf92a1fea7ed","melee/4320D6203AE7A979":"melee_daaf540efe78","melee/1ACC85C3621C6DC0":"melee_e5c4e6f6d710","melee/3E87A970FC6C65B8":"melee_f47f49319377","melee/62E57AE7717BDCAC":"melee_0fe0bbeb60d7","melee/054C76691ABAEEC9":"melee_5a3492d2bfc8","melee/melee_create_sa_blazing_shovel":"melee_d4182cdd6d2a","melee/4FEC5910D75B98B1":"melee_6c015ff7b646","melee/733CA6C28B9BA262":"melee_20bc66f3bf08","melee/29760C6FABA3E56F":"melee_37cf290c9f35","melee/700D26C0EC5B5E5B":"melee_be6937233c3f","melee/109BE4424E7A5255":"melee_646d09a605f8","melee/12F8A4F46DD59365":"melee_2b212659adb6","melee/58136BA5C5EB5F38":"melee_c04d29db6f12","melee/233170A871CE6D52":"melee_d9438a03ffff","melee/1A4880717B58EEC8":"melee_6dcc2f46f5ef","melee/5DF833E759998345":"melee_4e5822dc85f9","melee/39373A73CA1B6111":"melee_dbe685c9b1ed","melee/2814D46E3287EB92":"melee_14eb185575fa","melee/628A17F45D81C945":"melee_06d3790375f2","melee/33D6C8459CFE30FA":"melee_4835d79386fe","melee/2E8AEC049DD56F7C":"melee_8a684a2bf17d","melee/15EB6DC20E981B06":"melee_872a13a43ede","melee/0CD7E154E15A46AE":"melee_df8950a8e965","melee/59879CA20ADDF59D":"melee_e7c8b4fb0c90","melee/301CB3F8A67593DD":"melee_da06c000eee5","melee/7CDB4314A3C51B34":"melee_edf37e628dbd","melee/176024921B85E382":"melee_c6fe78bf90aa","melee/2D1FE6A5FF031976":"melee_d2186a6ae6b9","melee/55AECC0B8FD9CC70":"melee_f79f0fd3e859","melee/2085402714877F5F":"melee_b8cfd6acea21","melee/3EAC55BCEACC1640":"melee_2f64b0686ca6","melee/00C316C178350690":"melee_c6d3a34ab480","melee/7B5AEFD9D7880C59":"melee_2fb6c72d6956","melee/4624FD06651E9BA9":"melee_e93d9765cc3a","melee/3BD7495AE4874A74":"melee_221453a26c97","melee/202A8EC727E05C9E":"melee_ffe626d5bae7","melee/5A0F254F2992C4F0":"melee_b4a3253e0407","melee/013970A8B498C451":"melee_e468eb85dc6d","melee/074AA2E45942D29F":"melee_a295ee094d45","melee/4B7194DD924D9AB6":"melee_f985eaa8f694","melee/spore:armads":"melee_85563e7d020e","melee/spore:cleaver":"melee_76890660fbec","melee/spore:combat_shovel":"melee_653dcd5cf6a1","melee/spore:greatsword":"melee_cb33a9c19546","melee/spore:halberd":"melee_a7ed42ba177a","melee/spore:knife":"melee_63d24281eba6","melee/spore:mace":"melee_0f1469b28403","melee/spore:maul":"melee_93e806503bcd","melee/spore:saber":"melee_0ba255544f98","melee/spore:scythe":"melee_93b9431db264","melee/spore:sickle":"melee_1fd419f148da","part/bf1:ammo_mod_chauchat":"part_b3ad5d3ea727","part/bf1:ammo_mod_slug":"part_d6b7177db6cf","part/bf1:bayonet_general":"part_a08c9c5c2317","part/bf1:grip_light_bipods":"part_20cdac99989e","part/bf1:grip_trench_bipods":"part_0d7587a4b7d5","part/bf1:laser_integrated":"part_049dc62a9e66","part/bf1:marksman_scope":"part_36f4d303b591","part/bf1:oem_muzzle_choke":"part_fd5ed512d602","part/bf1:raider_club":"part_e468088990fb","part/bf1:scope_nvk_nxt":"part_ac238cb0f70d","part/bf1:sight_fusion_holo":"part_8d930feec4f7","part/bf1:sight_nydar":"part_056561d38a3e","part/bf1:sight_okp8":"part_18e0eb766c1c","part/bf1:sight_reflector":"part_ccfead201f27","part/bf1:sniper_scope":"part_966d43d467fb","part/gucci_attachments:grip_anchorage":"part_9dd8f08d580e","part/gucci_attachments:grip_angled3":"part_33622b81604d","part/gucci_attachments:grip_bcm":"part_810eed962ed4","part/gucci_attachments:grip_bipod1":"part_e25599bf851c","part/gucci_attachments:grip_bipod2":"part_9373983a8c93","part/gucci_attachments:grip_bipod_aio":"part_271af3fa0233","part/gucci_attachments:grip_bojin1":"part_94bb6b53631a","part/gucci_attachments:grip_cqr":"part_85399f38f589","part/gucci_attachments:grip_flat":"part_707bdc5bb2e1","part/gucci_attachments:grip_phase":"part_a9894c5226d4","part/gucci_attachments:grip_rk1_b25u":"part_141a1f1099dc","part/gucci_attachments:grip_rk2":"part_1aecd152669d","part/gucci_attachments:grip_rk6":"part_2f5076631128","part/gucci_attachments:grip_td":"part_5ab4e1b20666","part/gucci_attachments:grip_vert1":"part_1addbb853016","part/gucci_attachments:grip_vert2":"part_41a8e4b5f4cd","part/gucci_attachments:grip_vert3":"part_eb80d9208619","part/gucci_attachments:grip_vert6":"part_95cd1bf02e02","part/gucci_attachments:muzzle_b_claun50":"part_755e08a4639f","part/gucci_attachments:muzzle_b_estein290":"part_3f87bed7b700","part/gucci_attachments:muzzle_b_fjx":"part_bf670c2709da","part/gucci_attachments:muzzle_b_komodo":"part_ee73debd35c2","part/gucci_attachments:muzzle_fr_coors2":"part_c378cd0de8c6","part/gucci_attachments:muzzle_fr_kx30":"part_0c17f2ffae17","part/gucci_attachments:muzzle_fr_wolf":"part_3d5cc3e454bd","part/gucci_attachments:muzzle_kraken":"part_10eaefe3d06c","part/gucci_attachments:muzzle_pws":"part_21249215e913","part/gucci_attachments:muzzle_s_fd197":"part_ca58b355f3f0","part/gucci_attachments:muzzle_s_fss5":"part_939d878f0603","part/gucci_attachments:muzzle_s_gogol9":"part_dee8267ea0c8","part/gucci_attachments:muzzle_s_gsx":"part_abb84061bcbf","part/gucci_attachments:muzzle_s_osprey":"part_510c13b332df","part/gucci_attachments:muzzle_s_widemouth":"part_3025bd000b0e","part/gucci_attachments:muzzle_s_z60":"part_69da9c22888e","part/gucci_attachments:scope_bojin1":"part_5ce7fac191cd","part/gucci_attachments:scope_karrina":"part_d331a14c7461","part/gucci_attachments:sight_hco":"part_1453b5bf9c9a","part/gucci_attachments:sight_olight_red_dot":"part_47d144731990","part/gucci_attachments:stock_ar1":"part_c510d3ff743f","part/gucci_attachments:stock_ar2":"part_2439d0a7b2fe","part/gucci_attachments:stock_ar3":"part_589633d2f0a1","part/gucci_attachments:stock_bojin1":"part_3b2f375f15fd","part/gucci_attachments:stock_heavy1":"part_65ea47ef01cc","part/gucci_attachments:stock_heavy2":"part_69a898108a9b","part/gucci_attachments:stock_light1":"part_060b13c044f7","part/gucci_attachments:stock_light2":"part_3dbac3a1ae17","part/gucci_attachments:stock_light3":"part_f71516cbcf4b","part/gucci_attachments:stock_precise":"part_87110ed18dd8","part/rebel:bayonet_macd1":"part_d36b1bb4af38","part/rebel:rs1_axe":"part_d1528874c0c0","part/rebel:scope_70s":"part_0177b139fc91","part/rebel:stock_sp":"part_c519466ad517","part/rebel:stock_spa":"part_4190441e805a","part/suffuse:grip_flashlight":"part_c05f2f8a6465","part/suffuse:grip_m203":"part_7430215cf57a","part/suffuse:grip_td":"part_a2c22beb35aa","part/suffuse:grip_td_black":"part_f336b62183dc","part/suffuse:grip_td_blue_grey":"part_72abd190e876","part/suffuse:grip_td_green":"part_123ef172337e","part/suffuse:laser_an_peq_2a":"part_886aabc88f96","part/suffuse:laser_dbala2":"part_792fb20fa485","part/suffuse:laser_pistol":"part_e7aeec954ffe","part/suffuse:m7_silencer":"part_6a1d2f3c500a","part/suffuse:pistollaser":"part_a67011fccd28","part/suffuse:rm277_silencer":"part_d157a64f66d0","part/suffuse:scope_compm4":"part_3a6c78e05412","part/suffuse:scope_ks23m":"part_4c22118f5090","part/suffuse:scope_pf98a":"part_51d25da59d71","part/suffuse:scope_qlu11s":"part_44d7e83d5a8a","part/suffuse:scope_sig_tango_msr_1_6":"part_e9c745d1ddcb","part/suffuse:sight_cobra_ekp_818":"part_aded417de729","part/suffuse:sight_dbala2":"part_d80f515b09d0","part/suffuse:stock_bcm_mod2_sopmod":"part_70ca04b8717d","part/suffuse:stock_colt":"part_41c4f9dd86be","part/suffuse:stock_colt_plus":"part_7efcc4823078","part/suffuse:stock_elf_ultralight":"part_cfec2ab54762","part/suffuse:stock_n4":"part_96041c8a4d0c","part/suffuse:stock_sig_black":"part_483243cb3ad1","part/suffuse:stock_sig_blue_grey":"part_61c0b5a822fb","part/suffuse:stock_sig_desert":"part_506e0590c54a","part/suffuse:stock_vltor_emod_black":"part_edcd6bbb2050","part/suffuse:stock_vltor_emod_desert":"part_526ffdab5498","part/suffuse:stock_vltor_emod_green":"part_7f8d3401a7fa","part/tacz:ammo_mod_fmj":"part_da6b26b411cb","part/tacz:ammo_mod_he":"part_bcf048821503","part/tacz:ammo_mod_hp":"part_a90abd39d112","part/tacz:ammo_mod_i":"part_78d73eadccc1","part/tacz:ammo_mod_slug":"part_646ec48929ad","part/tacz:bayonet_6h3":"part_b77c51bec2db","part/tacz:bayonet_m9":"part_f383b0edd2c3","part/tacz:deagle_golden_long_barrel":"part_9cfda1e5f47a","part/tacz:extended_mag_1":"part_1ea00d083bf2","part/tacz:extended_mag_2":"part_0bc4a66286ed","part/tacz:extended_mag_3":"part_2d212012d73c","part/tacz:grip_cobra":"part_ada7247880ef","part/tacz:grip_cqr":"part_85fb02fb50c2","part/tacz:grip_magpul_afg_2":"part_c51baabe9b87","part/tacz:grip_osovets_black":"part_85c268b996e1","part/tacz:grip_rk0":"part_1a1ef3f3a758","part/tacz:grip_rk1_b25u":"part_4fdabf5f30b5","part/tacz:grip_rk6":"part_ea77a82805dc","part/tacz:grip_se_5":"part_1d50532b968b","part/tacz:grip_td":"part_61d93c44024a","part/tacz:grip_vertical_military":"part_c412a33ac267","part/tacz:grip_vertical_ranger":"part_b770fbe72359","part/tacz:grip_vertical_talon":"part_e3f2f4902c95","part/tacz:laser_compact":"part_bd45c3bbd0f5","part/tacz:laser_lopro":"part_a8b09a97d8be","part/tacz:laser_nightstick":"part_7d9d00f945cb","part/tacz:laser_peq15":"part_290198fa8132","part/tacz:laser_peq6":"part_f5bf7a464de9","part/tacz:light_extended_mag_1":"part_28d06507038f","part/tacz:light_extended_mag_2":"part_c9891427da23","part/tacz:light_extended_mag_3":"part_7511959ea19b","part/tacz:muzzle_brake_cthulhu":"part_77900d2d28d3","part/tacz:muzzle_brake_cyclone_d2":"part_5afd30bfbc03","part/tacz:muzzle_brake_mastiff_sg":"part_70d4b5b2bbd1","part/tacz:muzzle_brake_pioneer":"part_ca0ddc31af34","part/tacz:muzzle_brake_timeless50":"part_fcab79d13ce6","part/tacz:muzzle_brake_trex":"part_ae0bda487fbe","part/tacz:muzzle_choke_sg":"part_99bde486314b","part/tacz:muzzle_compensator_trident":"part_70ab6f2d25ba","part/tacz:muzzle_silencer_knight_qd":"part_898ec2649c4b","part/tacz:muzzle_silencer_mirage":"part_2a3e63429cdc","part/tacz:muzzle_silencer_phantom_s1":"part_e2e310ffd3d9","part/tacz:muzzle_silencer_ptilopsis":"part_ca92a0b58e6e","part/tacz:muzzle_silencer_sg":"part_7dbca88da16c","part/tacz:muzzle_silencer_ursus":"part_f7145a36953f","part/tacz:muzzle_silencer_vulture":"part_170241b136c6","part/tacz:muzzle_silencer_wraith":"part_a65a9c0acda1","part/tacz:oem_stock_heavy":"part_603a8103eda5","part/tacz:oem_stock_light":"part_0406e0dcfe36","part/tacz:oem_stock_tactical":"part_49de56d2dae5","part/tacz:scope_1873_6x":"part_77e9e19ce3a0","part/tacz:scope_98k":"part_19cba24a5d41","part/tacz:scope_acog_ta31":"part_e090eb198f27","part/tacz:scope_aug_default":"part_bba244b91c90","part/tacz:scope_contender":"part_d5e2a8c81545","part/tacz:scope_elcan_4x":"part_8ecf53bdfc0f","part/tacz:scope_hamr":"part_01060b58b647","part/tacz:scope_lpvo_1_6":"part_cc96f2b3057e","part/tacz:scope_mk5hd":"part_bfa8590930b3","part/tacz:scope_qmk152":"part_df1030d3416f","part/tacz:scope_retro_2x":"part_4a8e65448e94","part/tacz:scope_standard_8x":"part_52a15528f585","part/tacz:scope_vudu":"part_3af1da96e277","part/tacz:shotgun_extended_mag_1":"part_cf8ed5f86b46","part/tacz:shotgun_extended_mag_2":"part_f8570090ea0c","part/tacz:shotgun_extended_mag_3":"part_ed6cca22d2cd","part/tacz:sight_552":"part_d3fdc250a7d0","part/tacz:sight_acro_pistol":"part_c2085d83bd84","part/tacz:sight_acro_rifle":"part_9d0d0723ad49","part/tacz:sight_coyote":"part_e1b69a26d00b","part/tacz:sight_deltapoint_pistol":"part_6e8d1b201332","part/tacz:sight_deltapoint_rifle":"part_f96d27131803","part/tacz:sight_exp3":"part_c5d108a64854","part/tacz:sight_fastfire_pistol":"part_a0b2f9959717","part/tacz:sight_fastfire_rifle":"part_0a7a16ee1d66","part/tacz:sight_okp7":"part_324401cd96f6","part/tacz:sight_p90":"part_064f7cfce65b","part/tacz:sight_pk06_pistol":"part_ae19fe4d7a5e","part/tacz:sight_pk06_rifle":"part_6a55f747a88e","part/tacz:sight_rmr_dot":"part_0a2d0fe85bb8","part/tacz:sight_sro_dot":"part_ffc2766d0b2f","part/tacz:sight_srs_02":"part_ca5d8b9b16af","part/tacz:sight_t1":"part_caf979d9960c","part/tacz:sight_t2":"part_42bffb205976","part/tacz:sight_uh1":"part_4da299e4f43a","part/tacz:sniper_extended_mag_1":"part_f490c52e21aa","part/tacz:sniper_extended_mag_2":"part_43369a671653","part/tacz:sniper_extended_mag_3":"part_a579d83be78b","part/tacz:stock_ak12":"part_0f3916cd8dc3","part/tacz:stock_carbon_bone_c5":"part_3a6ec2748185","part/tacz:stock_heavy_spas_12":"part_abc0176bd626","part/tacz:stock_hk_slim_line":"part_0e1168643df7","part/tacz:stock_m4ss":"part_b5e157c3bd8d","part/tacz:stock_militech_b5":"part_c9e7398b010c","part/tacz:stock_moe":"part_cccfbb5463ab","part/tacz:stock_ripstock":"part_4922d643628d","part/tacz:stock_sba3":"part_b046fe101190","part/tacz:stock_tactical_ar":"part_f232f02f1544","part/tacz:stock_tactical_spas_12":"part_2b16ef755372","part/tacz:ammo_mod_overpressure_recoil":"part_aec6021e6dfb","part/tacz:grip_magpul_afg":"part_c49850db155f","part/tacz:grip_troy":"part_7486dc70a9b3","part/tacz:laser_ngal":"part_0afe6582a0e8","part/tacz:muzzle_silencer_socom_rc1":"part_e28d395f4268","part/tacz:oem_barrel_cannon":"part_7ca81de1b539","part/tacz:oem_grip_cover":"part_6bd60fbea53b","part/tacz:oem_m16a1_handguard_a2":"part_f4126e4e4290","part/tacz:oem_m1897_bayonet":"part_155614cfe0d6","part/tacz:oem_side_cover":"part_8a99fc4d9000","part/tacz:oem_sight_1":"part_bd32c494f4e8","part/tacz:oem_sight_2":"part_912c061563c5","part/tacz:oem_sight_aug":"part_a78cc8a261d0","part/tacz:oem_sight_hk":"part_bca626b20b34","part/tacz:oem_stock_removed":"part_954771c77ed7","part/tacz:oem_stock_unfolded":"part_bb813a4a29ce","part/tacz:scope_1866_4x":"part_4816f529531b","part/tacz:scope_amg_10":"part_43c5f6875636","part/tacz:scope_c79":"part_dfb50a6e9a19","part/tacz:scope_mk4ert":"part_23027448f76c","part/tacz:scope_pso_1":"part_b0113d61b0be","part/tacz:scope_reap_ir":"part_aba08d0ed1c9","part/tacz:scope_xl50":"part_583f99eaf19c","part/tacz:scope_xm157":"part_6d3f2c1f247e","part/tacz:sight_1p87":"part_1877d34772b9","part/tacz:sight_apm4s":"part_cb2d64f88c30","part/tacz:sight_infitac_fmp13":"part_30aa02b1f58a","part/tacz:stock_heavy_ctr":"part_eef6f54bef9b","part/tacz:stock_psg":"part_6aa090d0dfcf"},clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,x)=>a+(b-a)*x;
const PI=Math.PI, sin=Math.sin, ease=t=>clamp(t)**2*(3-2*clamp(t));
const wait=new Map();
function raw(k){
 const bin=document.getElementById('arms-'+k);
 if(bin)return Promise.resolve(bin.textContent);
 if(window.installBookCSS&&document.readyState==='loading')return new Promise((ok,no)=>document.addEventListener('DOMContentLoaded',()=>raw(k).then(ok,no),{once:true}));
 if(DATA[k])return Promise.resolve(DATA[k]);
 if(!wait.has(k))wait.set(k,new Promise((ok,no)=>{
  const tag=document.createElement('script');tag.src='./data/arms/'+k+'.js';
  tag.onload=()=>{tag.remove();wait.delete(k);ok(DATA[k]);delete DATA[k]};
  tag.onerror=()=>{tag.remove();wait.delete(k);no(new Error('缺少模型文件 '+k))};
  document.head.append(tag);
 }));
 return wait.get(k)
}
async function decode(k){
 const data=await raw(k);const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),s=>s.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return JSON.parse(await new Response(stream).text());
}
let roomData,flashData;
async function acquire(key){
 const [d,r,f]=await Promise.all([decode(INDEX[key]),roomData??=decode('room'),key.startsWith('guns/')?(flashData??=decode('flash')):null]);
 return {d,r,f}
}
function resources(){
 let released=false;const assets=new Set(),hold=o=>{if(released)o.dispose();else assets.add(o);return o};
 function release(){released=true;for(const o of assets)o.dispose();assets.clear()}
 function texture(src){
  return new Promise((ok,no)=>{
   const img=new Image();img.onload=()=>{
    const map=hold(new T.Texture(img));map.magFilter=T.NearestFilter;map.minFilter=T.NearestMipmapLinearFilter;
    map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true;ok(map)
   };img.onerror=()=>no(Error('无法解码模型贴图'));img.src='data:image/png;base64,'+src
  })
 }
 async function textures(dict){
  const entries=await Promise.all(Object.entries(dict).map(async([k,v])=>[k,await texture(v)]));
  return Object.fromEntries(entries)
 }
 return {hold,release,texture,textures}
}
function group(parent){const g=new T.Group();if(parent)parent.add(g);return g}
function draw(host,geo,mat){const m=new T.Mesh(geo,mat);host.add(m);return m}
function baseMaterial(res,map){
 return res.hold(new T.MeshStandardMaterial({map,alphaTest:.38,side:T.DoubleSide,roughness:.75,metalness:.06}));
}
function bounds(o){o.updateWorldMatrix(true,true);return new T.Box3().setFromObject(o,true)}
function size(o){return bounds(o).getSize(new T.Vector3())}
function objectBuffer(rows){
 const geo=new T.BufferGeometry(),pos=[],uv=[];
 for(let i=0;i<rows.length;i+=5){pos.push(rows[i],rows[i+1],rows[i+2]);uv.push(rows[i+3],rows[i+4])}
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return geo
}
// Like generated item models, draw the actual opaque texels and only exposed edges.
function edged(map){
 const im=map.image,w=im.width,h=Math.min(im.height,w),c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d');ctx.drawImage(im,0,0);
 const pixels=ctx.getImageData(0,0,w,h).data;
 const solid=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&pixels[4*(y*w+x)+3]>=96;
 const rows=[],z=w/32;
 function rect(a,b,c,d){rows.push(...a,...b,...c,...a,...c,...d)}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(solid(x,y)){
  const pt=(i,j,q)=>[x+i,h-y-j,q*z,(x+.5)/w,1-(y+.5)/im.height];
  const a=pt(0,0,1),b=pt(0,1,1),c=pt(1,1,1),d=pt(1,0,1),e=pt(0,0,-1),f=pt(0,1,-1),g=pt(1,1,-1),l=pt(1,0,-1);
  rect(a,b,c,d);rect(l,g,f,e);
  if(!solid(x-1,y))rect(e,f,b,a);
  if(!solid(x+1,y))rect(d,c,g,l);
  if(!solid(x,y-1))rect(e,a,d,l);
  if(!solid(x,y+1))rect(b,f,g,c)
 }
 return objectBuffer(rows)
}
function blocks(host,res,mat,list){
 const order={south:[7,4,5,6],north:[2,1,0,3],up:[3,7,6,2],down:[4,0,1,5],west:[3,0,4,7],east:[6,5,1,2]},sets={};
 for(const el of list){
  const [x,y,z]=el.from,[X,Y,Z]=el.to,r=el.rotation;
  const p=[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z],[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]].map(v=>{
   if(!r?.angle)return v;
   const o=new T.Vector3(...r.origin),axis=new T.Vector3();axis[r.axis]=1;
   return new T.Vector3(...v).sub(o).applyAxisAngle(axis,r.angle*PI/180).add(o).toArray()
  });
  for(const [n,face]of Object.entries(el.faces)){
   const ids=order[n], [l,t,h,b]=face.uv||[0,0,16,16],uv=[[l,t],[l,b],[h,b],[h,t]];
   const arr=sets[face.texture]??=[];
   for(const i of [0,1,2,0,2,3]){
    const [u,v]=uv[(i+(face.rotation||0)/90)%4];arr.push(...p[ids[i]],u/16,1-v/16)
   }
  }
 }
 for(const [n,a] of Object.entries(sets))draw(host,res.hold(objectBuffer(a)),mat[n])
}
// Bake static branches, retain only animated joints and the muzzle locator.
function rig(parent,res,mat,[w,h,nodes],split){
 const links=[],chunks=[],joints=[];
 const chunk=base=>{const c={base,rows:[]};chunks.push(c);return c};
 const initial={c:chunk(parent),index:-1,m:new T.Matrix4()};
 for(const [p,pose,boxes,label] of nodes){
  const prev=p===-1?initial:links[p];
  let {c,index}=prev;
  const [x,y,z,rx,ry,rz]=pose;
  const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'ZYX')).setPosition(x,y,z).premultiply(prev.m);
  const separate=split(label,p);
  if(separate){
   const bind=group(c.base),bone=group(bind);bind.matrixAutoUpdate=false;bind.matrix.copy(m);
   c=chunk(bone);index=-1;m.identity();bone.name=label;joints.push(bone)
  }
  links.push({c,index:c.rows.length,m});
  c.rows.push([index,separate?[0,0,0,0,0,0]:pose,boxes])
 }
 for(const c of chunks)if(c.rows.some(q=>q[2].length))draw(c.base,res.hold(CS.geometry([w,h,c.rows])),mat);
 return joints
}
function model(res,type,d,maps,variant,special){
 const host=group(),o=group(host),joints=[],mat={};
 for(const [k,map] of Object.entries(maps))mat[k]=baseMaterial(res,map);
 let muzzle,offset=0;
 if(type==='guns'){
  o.rotation.x=PI;
  joints.push(...rig(o,res,mat.gun,d.shape,k=>k==='muzzle_flash'||!!d.motion[k]));
  for(const [key,shape] of d.extras||[])rig(o,res,mat[key],shape,()=>false);
  muzzle=joints.find(j=>j.name==='muzzle_flash')
 }else if(type==='armor'){
  o.rotation.x=PI;
  const layer=(m,s,isSkin)=>{
   for(const joint of rig(o,res,m,s,(k,p)=>p<0)){
    joint.userData.skin=isSkin;joints.push(joint)
   }
  };
  layer(mat.steve,special.skin,true);
  for(const [t,s] of d.variants[variant][1])layer(mat[t],s,false)
 }else if(d.tri)draw(o,res.hold(objectBuffer(d.tri)),mat.board);
 else if(d.shape){rig(o,res,mat.board,d.shape,()=>false);o.rotation.x=PI}
 else if(d.blocks)blocks(o,res,mat,d.blocks);
 else for(const [key,map]of Object.entries(maps))draw(o,res.hold(edged(map)),mat[key]).position.z=offset+=.002;
 let dims=size(o);
 if(type==='melee'&&!d.sprite){
  if(dims.z>dims.x*1.2)o.rotation.y=PI/2;
  if(d.tri)o.rotation.y+=PI;
  if(!d.guard){
   // Align the longest visible axis of diagonal Java models with the display.
   o.updateMatrixWorld(true);
   let n=0,u=0,v=0,xx=0,yy=0,xy=0;
   const point=new T.Vector3();
   o.traverse(m=>{
    if(!m.isMesh)return;
    const coords=m.geometry.attributes.position;
    for(let i=0;i<coords.count;i++){
     const {x,y}=point.fromBufferAttribute(coords,i).applyMatrix4(m.matrixWorld);
     n++;u+=x;v+=y;xx+=x*x;yy+=y*y;xy+=x*y
    }
   });
   const angle=.5*Math.atan2(2*(xy-u*v/n),xx-yy+(v*v-u*u)/n);
   host.rotation.z=PI*.287-angle-(angle<-.24?PI:0)
  }
 }
 const center=bounds(o).getCenter(new T.Vector3());o.position.sub(center.applyAxisAngle(new T.Vector3(0,0,1),-host.rotation.z));
 dims=size(host);
 if(!(Number.isFinite(dims.length())&&dims.length()>0))throw Error('模型为空');
 return {host,joints,muzzle,dims}
}


// Three work areas on a shared 16-unit block grid. Batch repeated tiles.
function workshop(scene,res,type,maps,target){
 const gun=type==='guns',armor=type==='armor',forge=type==='melee';
 const warm=gun?0xffb055:armor?0x64faff:0xff6834;
 const bank={},cube=res.hold(new T.BoxGeometry()),lights=[],m=new T.Matrix4();
 function tile(k,x,y,z,w=1,h=1,d=1,tint=0x888e9c){
  const id=k+tint;
  const entry=bank[id]??={k,tint,matrices:[]};
  entry.matrices.push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
 }
 const glow=res.hold(new T.MeshBasicMaterial({color:warm})),white=res.hold(new T.MeshBasicMaterial({color:0xddfaff}));
 function strip(x,y,z,w,h,d,c=glow){
  const a=draw(scene,cube,c);a.scale.set(w,h,d);a.position.set(x,y,z);return a
 }
 const dark='polished_blackstone',steel='polished_deepslate',wall=forge?'stone_bricks':armor?'smooth_stone':'gray_concrete';
 for(let i=-13;i<=13;i++){
  for(let j=0;j<16;j++){
   if(j<9)tile(forge?'deepslate_tiles':steel,i,-2.57,2-j,1,1,1,0x535c68);
   tile(i%4===0?dark:wall,i,j-2,-6.2,1,1,1,forge?0x746258:0x626f82);
  }
  tile(dark,i,2.9,-5.55,1,.22,.45);
  tile(steel,i,-1.57,-5.5,1,.86,.48)
 }
 for(let i=-12;i<=12;i+=4){
  tile(steel,i,.25,-5.35,.58,5,.65);
  for(const y of [-1.45,1.74,2.46])tile(dark,i,y,-5.26,.79,.28,.92);
  if(i!==0)strip(i,.17,-5,.11,2.5,.1)
 }
 const targets=[];
 for(const side of [-1,1]){
  for(let n=0;n<3;n++){
   const x=((gun?2.92:2.46)+4*n)*side;
   strip(x,2.43,-4.9,2.35,.078,.17,white);
   if(gun){
    const holder=group(scene);holder.position.set(x,1.29,-4.72);targets.push(holder);
    for(const [a,b,t] of target){
     const block=draw(holder,cube,res.hold(new T.MeshLambertMaterial({map:maps[t],color:t==='target_top'?0xbcb4ac:0x737783})));
     block.scale.set(...a.map((v,j)=>(b[j]-v)/14));block.position.set(...a.map((v,j)=>(b[j]+v)/14))
    }
    for(let j=0;j<7;j++)tile('copper_block',x,-2.05,1-j,.065,.05,1,0xffb76a);
   }else if(armor){
    for(let j=-1;j<=1;j++){
     const col=x+j*.82;
     tile('iron_block',col,.06,-4.9,.8,3.97,.9,0x435768);
     tile('gray_concrete',col,.06,-4.42,.73,3.78,.06,0x647382);
     for(let z=0;z<4;z++)tile(dark,col,1.43-z*.13,-4.36,.5,.067,.06);
     tile(steel,col+.19,.09,-4.32,.14,.47,.095);strip(col-.08,.83,-4.355,.19,.05,.05)
    }
   }else{
    for(let j=-1;j<=1;j++){
     tile('blast_furnace_front',x+j,-1.44,-4.44,1,1,1,0xd8a595);
     tile('chiseled_stone_bricks',x+j,.33,-4.86,1,1,1,0x77554a);
     tile('redstone_lamp_on',x+j,-.62,-4.5,1,.6,.94,0xff8050);
     tile('iron_bars',x+j,-.61,-3.95,1,.7,.12);
    }
    tile(steel,x,1,-4.58,3.45,.37,1.4);
    tile(dark,x,-.93,-4.53,3.25,.16,1.23);
    strip(x,-.83,-3.89,2.9,.075,.09);
    for(let j=0;j<9;j++)tile(j%2?dark:steel,x-side*1.37,3.1-j*.26,-3.72,j%2?.08:.21,.29,.13)
   }
  }
  for(let j=0;j<6;j++){
   const x=side*(3.8+j*.94);
   tile(gun?'barrel_side':dark,x,-1.58,-2.32,.92,.95,.98);
   tile(steel,x,-1.06,-2.32,.96,.12,1);
   tile(dark,x,-1.61,-1.8,1,.15,.09);
   if(j%2===0)strip(x,-1.61,-1.73,.68,.06,.08)
  }
  strip(side*2.29,-2.03,-.38,.055,.04,4);
  for(let j=0;j<7;j++)tile(steel,side*2.45,-2.035,-2.7+j*.6,.15,.06,.25);
 }
 for(let i=-13;i<=13;i++)for(let j=3;j<=9;j++)tile(steel,i,-2.57,j,1,1,1,0x535c68);
 const center=group(scene),plates=[...targets,center];
 if(gun){
  for(const [a,b,t] of target){
   const block=draw(center,cube,res.hold(new T.MeshLambertMaterial({map:maps[t],color:t==='target_top'?0xead7bb:0x8592a4})));
   block.scale.set(...a.map((v,j)=>(b[j]-v)/10));block.position.set(...a.map((v,j)=>(b[j]+v)/20))
  }
  center.position.set(0,.32,-4.29);center.scale.setScalar(.61);
  // Smaller plates on either side give long optics a second aiming point.
  for(const side of [-1,1]){
   const plate=center.clone();plate.position.x=.92*side;plate.scale.setScalar(.18);center.parent.add(plate);plates.push(plate)
  }
 }
 for(const v of Object.values(bank)){
  const mat=res.hold(new T.MeshLambertMaterial({map:maps[v.k],color:v.tint,alphaTest:.35}));
  const mesh=res.hold(new T.InstancedMesh(cube,mat,v.matrices.length));
  v.matrices.forEach((mt,i)=>mesh.setMatrixAt(i,mt));scene.add(mesh)
 }
 // A low stepped square pedestal and moving perimeter markers.
 const baseMat=res.hold(new T.MeshStandardMaterial({map:maps[dark],color:0x718093}));
 const edgeMat=res.hold(new T.MeshStandardMaterial({map:maps[steel],color:0xa2b5c2}));
 const span=armor?1.54:1.78;const platform=group(scene),idx=scene.children.length;
 strip(0,-2.01,0,span+.25,.17,1.51,baseMat);
 strip(0,-1.918,0,span,.06,1.32,glow);
 strip(0,-1.852,0,span+.07,.099,1.41,edgeMat);
 const marker=strip(0,-1.854,.71,.26,.032,.01,white);
 const shadowMat=res.hold(new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:armor?.62:.38,depthWrite:false}));
 const shadow=draw(scene,res.hold(new T.CircleGeometry(.5,32)),shadowMat);
 shadow.rotation.x=-PI/2;shadow.position.y=-1.798;shadow.scale.set(span*.84,.72,1);
 platform.add(...scene.children.slice(idx));
 scene.background=new T.Color(0x0a1118);scene.fog=new T.FogExp2(forge?0x1f1315:0x0a1724,.052);
 scene.add(new T.HemisphereLight(0xe0edff,0xcabdac,1.94));
 const key=new T.DirectionalLight(0xfff7e4,3.1);key.position.set(-2,4,5);scene.add(key);
 const rim=new T.DirectionalLight(armor?0xb1faff:0xbfdfff,1.5);rim.position.set(1,3,-4);scene.add(rim);
 const live=new T.PointLight(warm,2,4,1.6);live.position.set(-.7,2,1.7);scene.add(live);
 for(const side of [-1,1]){
  const fill=new T.PointLight(warm,forge?5:2.4,4.7,1.8);fill.position.set(side*2.86,forge?-.55:1.15,-3.13);scene.add(fill);lights.push(fill)
 }
 const pos=new Float32Array(52*3),dustGeo=res.hold(new T.BufferGeometry());dustGeo.setAttribute('position',new T.BufferAttribute(pos,3));
 const dust=new T.Points(dustGeo,res.hold(new T.PointsMaterial({color:forge?0xff9e4f:0xa6d8ef,size:forge?.038:.025,opacity:forge?.83:.5,transparent:true,depthWrite:false})));
 dust.frustumCulled=false;scene.add(dust);
 const update=(t,hit,first=false,base)=>{
  if(base){platform.visible=!first;platform.position.set(base.x,0,base.z)}
  center.visible=first;
  if(gun)for(const p of plates)p.rotation.x=update.range?.deflection(p)||0;
  glow.color.setHex(warm).multiplyScalar(.87+.13*sin(t*2));
  marker.position.x=(span-.35)*(.5-((t*.32)%1));
  targets.forEach((n,i)=>{n.rotation.z=sin(t*1.1+i*2)*.024});
  lights.forEach((l,i)=>l.intensity=forge?5+sin(8*t+i)+sin(14*t):2.55+.65*sin(t*2+i));
  for(let i=0;i<52;i++){
   pos[i*3]=forge?Math.sign(sin(i*3.3+.1))*(1.43+(i%15)*.25)+.23*sin(t+i):6*sin(i*5)+.33*sin(i+t*.55);
   pos[i*3+1]=((t*(forge?.63:.18)+i*1.813)%4.77)-(forge?1.23:2);
   pos[i*3+2]=-2.8+1.4*sin(i*2.81)
  }
  dustGeo.attributes.position.needsUpdate=true
 };
 update.plates=plates;return update
}


// Follow the item's actual extremity as it turns, including user-selected angles.
function motionRibbon(res,scene){
 const g=res.hold(new T.BufferGeometry()),steps=14,pts=new Float32Array(steps*6),colors=[],idx=[];
 const pos=new T.BufferAttribute(pts,3);g.setAttribute('position',pos);
 for(let i=0;i<steps;i++){
  const value=(1-i/(steps-1))**1.4;
  colors.push(value,.58*value,.28*value,.11*value,.03*value,0);
  const a=i*2;if(i)idx.push(a-2,a-1,a,a,a-1,a+1)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);
 const mat=res.hold(new T.MeshBasicMaterial({transparent:true,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
 const ribbon=draw(scene,g,mat);ribbon.frustumCulled=false;ribbon.visible=false;
 let history=[],tip;
 return (pivot,host,f,t)=>{
  if(f<.2||f>.92){ribbon.visible=false;history=[];return}
  pivot.updateWorldMatrix(true,true);
  if(!tip){
   let score=-Infinity;tip=new T.Vector3();
   const v=new T.Vector3(),local=pivot.matrixWorld.clone().invert();
   host.traverse(o=>{
    if(!o.isMesh)return;
    const coords=o.geometry.attributes.position,m=new T.Matrix4().multiplyMatrices(local,o.matrixWorld);
    for(let i=0;i<coords.count;i++){
     v.fromBufferAttribute(coords,i).applyMatrix4(m);
     if(v.y+v.x*.66>score){score=v.y+v.x*.66;tip.copy(v)}
    }
   })
  }
  if(history[0]?.t!==t)history.unshift({t,v:tip.clone().applyMatrix4(pivot.matrixWorld),u:tip.clone().multiplyScalar(.68).applyMatrix4(pivot.matrixWorld)});
  history=history.filter(p=>t-p.t<.21).slice(0,steps);
  if(history.length<2){ribbon.visible=false;return}
  for(let j=0;j<steps;j++){
   const {v,u}=history[Math.min(history.length-1,j)];
   v.toArray(pts,6*j);u.toArray(pts,6*j+3)
  }
  mat.opacity=.58*ease((f-.2)/.12)*(1-ease((f-.68)/.24));
  pos.needsUpdate=true;ribbon.visible=true
 }
}


// Armor-only controls. Audio and model parts come from the same local packs as the guide.
const fieldKit={"hit":["SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAyAAAAAAAAAAAAAAD/+3DEAAAPgMkgNPYAClItK/cxIAIAVYyPKe7Gn0PNAnAtgmguBcFBq9KU297zRevviwwMDzTA8c2973vTpnKUprCxYsWLFixxevfvedbJYHAaExZSZm6xZSd+Zn73ve973cAHAAAHh4eHhhmYf4j/8DDw8fwPDw8PfgAGf///4AAAAB4eHh4YAADv///M//8PYNZse1kMZkpJTcajNiQUdTGH46u5bgWQztuE0w9LBmgYhRhgDqCiEDCyINgAmIgukSI70A6AroEYxiPFAgY4DRE3KKTHiYNUlGA5a8iCJWKBEvcudTDr1ImRVNP1LNEkVLJdSLnVSbP1puvWbuplPoKQrf9BSlIIINUvTc3W7f1p7J03Temo+zaZSNTA+wqRL2gw7pVhKlJsktBNOHtKt2UlUFIOUSxJ//tyxAmAEk2DWb2VgBo9NGklqBcQ1kNEh1XJIqZPxivPCQ4ewEx5e9eioBSEYG2DhLA06IW+zhqgVhUbkAWfHLq/o2/+OMR7PnWfx8s+Puuv3B8NSw2OGxuUDXNQdOnwQB277bH/Nz/NV/x7Vm20dRufHk2L0REEEt/wamiJcqaGjzqj4UnKD9wSZ//9Jxpp2X5BAWAQkAAAELE2ayQzywWFQ7VEICkjSIIR4gXBLZKCv1MmT0GpflnK89x4GQBYZdg0u1STjCw4xO6uTneyipEbRSMSOXpazJDM1s+gmcI4EKArEOGNFOHhb/Vs1URXxiK4wPj1Aw9Z0cwDj3VGVujvU9P0V9yREB1UUEEMrv0QQqr7C6MRqSSv8mlqo/2OUU/oSgCMJIgAAEi6nNGZgE0Tw1EErVcQOsj/+3DECwCPDYNVrDS2wniu6KGpFyAi7AnQuFC38lErXyum7Wjv/VRyRhz2v3VR6wcvatKpZRrMH/6kl256Xwt4TkmkuX1v/VWrqQdRFoiOLhLrqY7qX6oZ2TZP/VVUOhgwQKIkIiV1eU+zGsvNYYMTqtBMhBHaVWAYYAQNhsoFmR/iQWH2dC3NiSpBx0LkZiVggTDr6JzqW2Krx3/03nZp1Q6KqXgiDKMS5ZQXFpQySGLON907ySBDTQtkwO/035MF1RkOQ6aRmYkEFfAHEjBAYEFjAJowX++gpjhgtlGBqknUooCfTYuI62WarNVRCqo4cDAchND39U/QOgKUTAUOiIs7pZc7lmIuR0uo5nDBR9DvxK4cukOEHvAIwEVMXfl1ABiJRl3V5qxSkZCaTr9lbWxI0jl6bdBN//tyxBGAD0l3V6ww8QK5LqilvK34SBSzNMqzQ7NToQBF+4mLVCQ/rc8XHdGrboHns6fvyh3RDxMPAMB0YYTb/z+ccybHajU413/nNHC1XNkyR6//T1zx0ixxJ1Sium6dzVYnVZznOoweuz+IgQBgAAAhQGbCMhBmZCucLAhoBwX3BwAZ/ag5CWKjuX2f6/HHCoV/l+WrPo7uMsgGmfZLRj4m6mBgoAOBDSZMxTuvFN0l7le5flayFoy+3e/8ct/3GxySRKlzu3KGC34Fh0iFAGsv+/VBf/itm6j0XrfOpXorqIITxfDzhSSjUhysWDQgeBPBBKCWNa////slk/8XLVK0ptzp7/7VZbSCOOSqXuVXPgiHDI9touj+ukAAIAIBAUJkNOvMadJPkpADD1is7AagHH4AYDXnKS3/+3DED4ARgXVPTTzvyjavKemXlfi7b07Y7coYMBmzAucj4GGNRYMZGkSKBkWH/g6lpPBb2565//3z/rG5YEttwGS75HiRiOi3nzBOuLXRKLQcmGr7JzjCg8Pt89mMOHBUFwiQfGopGg0K//3Y9+qolEo7nltvVjlmFjlJ58sHSdqVAAUgAAEhROOJKaGWGaeBnbC1YRcPIAwFIx5sXUbxiV+ErhPqiOwNytu/qnDSRIOcL40QdImRdBeMZyrTPBjrMHd4h/qBzm/+rV3//S+oWoCeX3ITEIpHGXEZ6/PP5zIdJlugzRHAMXMT2YiMQwdAABakQIjBy//Z7vvIySNT2L/RUcriChwkOCChm5qMbUAAIAAAAUcpvAoiEZM4xc05E1xpAQZ0abg+nPFn5WPYhqbnovM4ZX7u//tyxBSBkNEHUU08uIJrrmoNp6H5FLhWhh/ZMDAi+GHrTSFYkPDJ2jl9aYmLDE2LhuWC2MV86xb69sSy/6kxBjWJeUZhpR8mJGTW3U+53QliOr853HsT0Ic13IHQwRD4SEg8JhD/gFT9BVGuqWBgsOR5sESosKfMqxKrUzEUbvG1OhQ0Y/eZhyGV2wCIQ6SYjDVMIfRLMqcq1XNcLLXHRQ8wZR2CRFXFDLF6vM7xthyObLZSJYBaI0kHcL4s7vjH1Te9y1lcNkjLgEhbVQ9a8b6mIbiYtCSxEW9hQOP0Z7H1X8IdfExQoIAdhtwfun//////V1Cchh8/1Nv3M3mNMcaFyWJaCi47X0994/9qgAAAFvm3cxx4EATEPTvizNmJIboua5SNPy+DelpVsCbiKqKOonNDXzU9itz/+3DEFgMQ1XNSzTztiigvqs2nlfjc4oSSdOAqyxjXEMTon6qYosVrs1qu57GTgCg1wH+mc6l1dU2QcCEEACCRJTnVm3nUrciOhnkiJpkxji81W/OOdBUScHyDYdUuQT9fp+sdc9f+/n6T8x5xLhygAIBMy30GAMRWuYDsKHAECa0AUZpQjqKFL6Q72WWvPSw06uuxPW+akKM2qwA8ASYytDsDPSDky5YobG4LtugHqQ9FvoWNQr4t96+txN/57jUrHjM+tN9Vc5kboqiw8kBx7ItlIZDUm9KuYaUQHoOGiRjt/7W+xHQWN+b+XdnocxCuZgFcROSj7i1dAcACQTJZT8TDKojAdVceq0EF5LisEaGRhbhJhLH5ZwVM0GkS+L5W0krBvA8px4qERiPCgv3CPO5tUx/paFr7//tyxB+CDyE/XOw8q9HmLWqpp5V4/+QvzDA8odGjSP93rbqZCxVhdBS1GILm/1zCzBEhCRWb/40pGdmMYx2ILwyiGYLIrPKHHwBJ1pBzmAYABABmlhUDJJjhg1Z4xcxtCqwYUZwZah8hj9CiFRnqPS7hG0w2eWbariMAjBgAKhJwwhRAgzIU65y5nUwodEhrlWqm//S2tCPtuhwkIDxjj+Uua9Fo7md0d24wzD/97vOw53VWX/fvs98ub01/tlXINOh144lpCjqVAEACAVvC07rSYxhhHjKCAi1oFQFk0ET3RB+2uR91vppXhzCl3lqtUssZWSHJjwKNCbytjtS2rLYKqSWUgIMwMSV06+jqdUW1iAZmdP2W6LWa06XUS1HDGJb+++irBig4yf+EBOdQRc0VFHv6hZMHixf/+3DEOIAPFP1U7IjZAa8MqnWGYWAgyZMjgodpRAAAkkAAASr0oEP8lbBWYKUWyjzcGRJBO15bEUIFCons2VvXld9y+nLQ4WOoTXaUuXw1aiyfXk9K+VLVm1aNvL6gZUljQaOmuVUetPMDpUZBQW9bhcKAYGTv4lO3/oLIpJJGjRKZeq00tZNlCkAAVGwAJSnukKxB4FYWAquCAswWiKEafXhuHH1dx341bjP1LFe9vHCvjJZCLIYPQNdkIXQUtNS2laHafy3sZys5hMaZhoqxFv/r6OzqYWYhUfUrWr9LINFAO440vv/Rv0dZ2d+naXTdrqxRIahOVeEdiKQAUQHGRjQ5VIZoDJjDqERxbkwCzeNVZKGyQ9E3pp41M6n5T21T1cbbY5A97CAIG6AyApkAhkD255xCGnYi//tyxFgADllxU6wktgH0oCiNlI8AsIEbNDDSt57z29U7CbMS5k5jnnfp63L8zroJgQBcwm5u0Iy//LlBgwpiAi/dsQhbR4TJ20ZW4CoGB84SSuTnExAYEADZAeROch53jMo4PtCGwoMyISsLazH4tHFEU+lpu3uffl1GiNccpQ8i6pwNwfRIk+/aGGRgdjKMEIb1O7+RJmUoRZ+x/279HNMYpDIcRK6FSn99HGBOyov/7dbf1/Sj3qV1ujmY0UuKmRnSmgyqmmQAVsAEiJeTwTxbGIzJBAMsZLvQCKjFA1ScShRB3nY/pVvgQ30t2XGGtieidKhVIkfxOyaVbcVtV8JHEgWttmHsfaIvc6EdHcrOp3WjvG10KiWQgkUC8qMj2kbWjshCi6vKn/VvVHX3f2/+ryo07uImnR3/+3DEcoAOWXtJTLxJyeszKSmnlTnMzaKspkEVXnUAgAKABgECpXtfM0aNasOY3FgwQ7HJoERqZMiuOq7kLh2+/NJll9W1ndtwzKGXJaqGLTZancyR2eyqenYzQT8qjM7A1X8v/V50s5ufWOvtSzL/eE+nSEBX2JoHAgw5tbS5mslWxxgSGiD2WzW9S3q0owXdNb/skSJgXKDxEWFiZMC2wEugOgWYMIViUzjGiwTNNNBSaLRhzYhFIXSwdhAPSKgHBTJK1bWawY3WEtBEFopK49AFeVTvU6oG4CtzLgzGWU9lM6y2Ma9r1m36FSeqHJcip6Z1RabKVxwRb7f9Vc6CiS0mkD3vSU0KicCkCO+bbMF2qgAAoAEBzeZR/JAzCBADrIh7Jb4UEDdSIxqwxNT8lp4yQmPrv5Ne//tyxI2CEG0vQO0MusHDJOglpglwTspVqESy2O4VC0su7eX42CDBJtkWZqbZ6e5062ksKN/0G/1DUErLsdQY0L//2lnkahGAz2GL/+/kZMTZsMlpwn+J33/2M+4VmjI8KDms+ur7lsAFrCFAYMBF01AQsTENsGLyKqGGDJG4Dfd8HSjWVmCJBqaptSuVV6HeN2iay7tqWuixuyJ5YfCYxDnBWw17HP+SE3bq2U1uR//qZn/a1eFFMk5P8558oesjggwN0rY6NeKiF0cXIIcNXSQF50ywsL0XqckEABxwHKhZpJOvErqIBdk+ocZT0rLpUu6Bn2GzQWKEz00IEPI/7cQhlChTEEibXUouQrMxCke4073sd2BdHte5UZx2g7rRTpfVDFKVjIdEfb720UKdd+/IuF0mSCH2I3r/+3DEpYAPCS89LLBricsfZ6WjDsjFCgBFDDFiJrkLkAA6YQA+r39f1grD0BqPsPgx1IolBYMgUwA5kwbPNNF3wVbvYDaqSMZI3quFqq4ImY6X7to9BA4brTOExjDMgMiqmrMnDXMme77CCmsc3y3IjI+lHrYw9iT0PEBYBIHDyQxOKNAJmJuLr7ib1b63Pqu/rlYAABWjSoBcCVCg3m9K1c8YloZDIDphx5REzEUMm22dSIBW8iRHwsiJMPLPWx6a67Hso6jq9xTpBnOLlKXRTyemBom5VVdI9FPUZe6D9I8CMXmN3A4woq7eKLvMzNtqLmctHftP82uzf/JZy93d1oNJlwdHHDh8oKtSLuINQKVOQmcCb/R3DWpfWBI7NBUKwL9w+IBV1WkXD0E641EYcV4siNWMgM2d//tyxMIADWD7P4wkTUHHIGahlI0wbjndbOWNJK1chD7hNIURDIWFEUA0OQWms76ZVYcyBDKjHs4tsewNFo6FTf0oGU2/0u6k4o6raLsqNSm6S0vozjxbKbtfqHv16+Rrfv+ZMCQ+ZYKJB4DtWIjZBqHuJWIcLWbKR79Yk64EAAHpaTGqbP/LDDDZIw1pr4ORGxCLAFQBBhEHxWxyKUosLvUID6+GkSaO+9pUiGiGSqayrljZ+sRH0RChqlHkDzKckb58SjDk3ytTOPlLRZGZN24KKBYdFst2p08pEjz0j9l7MU1ZsFIJ//UOns4hfzEZjGuUpe/OQ2Y215Zvv7b/tdRMaYAbqyxV7ATt73FJK4ALBD1RRoWxB4WFmKArHfZp7is7np2MPVBD2x02LSHkBE2kZicTAg0wRub/+3DE5gDRNUEwrCTLwhSnphWmGPi1AiUSVRF9QzRtELihbEMmVnF0T0LCxLK0EDhpVyy3m1jLVYeuewjikW5hzClBRhivI66hBWZamuDkSoa+0uPt+4VIThCxlXLq6JUntM3SRqTHkXAyxrTR8y7y1mTKM5+Kb+snMfP/u0alv3dONQAAaQAZGQEEl1XWIg0kpYkOtx4HcdaEIto8PFA/VQkpZIaUVi3p0KHCdbjadGBwh0XWyzzgiTkILYIEBsFSQq1ftLOdVMpyJyPwxaRWp/vC+HVVdEjevPXvWVRJBIq4bWQMlCfsbLlyxVlE/dtjsrXXbzm0/iPfszLj6dLf5cxrznzM7bf9Oxp4aoji54TU0zg8n0JH5g5x/lQvWF32Aw848y+FUk+ghY3EXSvu7CY3qgwFPj3e//tyxPCA0kl7Lqyky9JgrOWhpKH5+Oq48d6j1Fh448zYyKWI4UDi3ZkouUlamaC10FBANRxNtTWZFDkYwo+mbdtRhwN/dWHSX73m6W0+smfh5Fvv2a3bltLyJRQalykj6z3b+vT5jHVOnW1VhVYoP62Y5XZ/aFHsW40pv7XllUZt+5UwVcIHqZtfh8eGPYz1rSq+TlR2HLkANPkN2SyzgyNBpNsjPqI0Uido1ZIgpRs+gSNI2m0bduZQtxlEvNpVh6NxE+DZ5eNitRNNzsiu+8m6hGmysglLo5tlDKSIbC74QVkH3WGQXMprMYupK2nQxmp/ZbTju2V3rPT+KxkGp7j6nGh174gDRvHIb/RzXvng2Up+ayT6YQECABWwHHIUs7fgKkL6bg9blE8VAVHdl4I3TNMmLZxykQn/+3DE7YDSiY0ujSTOwj4tJYGWGXkiUNYI7kqoGCZXEkTNKDkg+aJQsSq6KBD0DlppTlWnBNB3RSl0Zv6ycnGFEWs0tP1dpsdPtN9azXXdNDWj8mzMTNSpN5ZaHt5tmmtuNaf2++9eEc9Aix5u5mb9TtOY9y7kv3+ymBy9p7+9b+IMNxkgEOwc67yY0sHUUzZY7S9BCA+LxxJZiM5MTRc0MKhRNAUROMS+61nAjGkyZulSfLnKYiG7PZaQ61mZ53RsRC1vodMt0LyDmWdnrKaUsVr/Ty6b65rtbLPmcmlI7Se2bqbvvvbkzvbUzXUP21y7FOKA7A4Aeqs0VJ1lrCqFhs9elzi6NqqVKAWgQ1FlcrAm8WkABTnrtfZpjgssGpULCSMqlMgtNrV6dOeazNrtOqWe1tFQ5mJc//twxO2A0qVdLA0k0co2KaXhlhkZXk3dRusTC09snz4SLEyeFNRMX9fksLqBKBElBdYpuTcztkmwkYg6px8c4uoLZLaiUkGe+XF031TNdkaxaUNpz5PlfzU83avcueZj5DZ+/f1Lau6rXD+9SOzJEaBLhpr+qbs7X/ohCEAAKrQdJC19p0i8q2HmHN7CXVhqLMqbvboEwYUmy1MPdJmlTK+Er3EycUbZFTDLypIbossJzhxpIpDmCEITLM7o3zmEruTz0rTmlWTTDY5aZ2XF43TKRZBTSSOcqZW5kXC3Kee8eVXzH3ceqSeJnzc7ffWzYtrnKRfN6LRhXbel7NvVT8/ncXUk/qweU9ZZe934fzYBBhEI6KF7gS0KCKznOf5sctgBr9M87x/FZBu/nQS/OvT/QcjAQUF1B//7csTuANEZPzCMsMjCUS8l4aYZeRhsDgY2NcAwbmo0kBhhwqpWMAwgUsgiRTkkgs84g7B83ohRFA78kugOCjOaDIkNOk2Ck5b9IeqTJuiuouDzJepBozcLfmQX3CSoyMCgM1oYkxH+cB063xnyPwVFXkplxXL20L3TBkPfKMhsXj6jFQKAAbnY9g+slnxRppkolbtRynicP5geES9gSQlw+w8qjSJCpCQoCbo3SI5NkTKHQWEMRUREQ4RwQr9GPQM7jTbb9SJyb4LfQaAMf/NEyGg2AyElN4hPddyp0cazbgqvG1UOSKyWMu9eflp/6bThBceIbnw17V/YUHmH2Jb/YTl9MwqN5ctl/4vxlTZvS4X0OdTJJTm/d7bd5vABcAGY6eS7o9CC77P3RadLLjuR6ZkMvhNqDI12//twxPIB0r1xLwwkz0peNSWhsw64qYQSA1+ERowMoWSSKL0xMw5FAsnFvJY66KpaytbsvNqk3I4Y+qyKw9eMS4RpSYLBFBnekDF0LlAimZOUYyz04iPaLctoO9cMIQdFAdOlAcBVMdWlSoqIC49iygqWYgH6IppQK66EYQVGAAHDqDwZkDrN1HgjxLokLyx6BJ93qkjeW5jT0tNTdsz1me7YpTsYlqjyMEllMUF2HnU7QWxChSjqy0ZdAimXl2DI+jILty2SblkEmheE3dpKXmYimdlabfcttt5Yt02Qbsi5SRRhahmFM1vC2NNCIjxncFeuPbxSF3LszIyrQ17lbcqMu4AHGuF26HKaYTjCgJ1YFJMcREbYEiUC9n+fJnUueC3DLyy2n1hGKHGbpZYJjBhRhtZoFBGqTP/7csTtANM5jyyspM3KDySmIaMOMLrqPTZXtlocxzybPxibRYiUZITiCSyXOsNHb0+5Rmfba0hVBRZW+ei91PQWy6kTGa8/4M9SvUHDuwMMHAUGBkyPUEkcUEAqeTbPCXPj3yOpTSZvGM/XKeGVtXkR81S+X2DX+t1j1T6Urv/VqhpAAaXCRJEd4AbEYwHDq5XLe6kbRrz6R3UDwBEZ2xwIQPhkTEiYoUCIDoQInuTYhdnIo7NoGmotZmgYET/S3DPhyQ764hQ0BgoyN3eMk0jXCehIKUOGRQx4lzk3aYlGGY6BiPvqJxjPOe9IR2sKmiPPbpp7pEV0MdB9TMNB1Epa7kGAvfbzHn0ACjvf9vXz/vf4HA4K0eBtQeZlQXCNjlTkuu823azgWNvNTDpKjOoOhxJVDw9iVZAw//twxPCB0i2RLq0YdcJarmWVlI55tGB1iopRdbYjpYtcTCCe4qw8wsWuQIteljEGtUlpKc9HfjY3WZhRln+ukirPppTdZTOaesbDd2YtvBRM5J2b1yfop3fNav5fz/fxn8dWvnS77Uz5l7pvmqh5AKE8eMiq3nZmrKUEFSD1AAA/vldKqqrRgGmpsF4oVCY24bWMpqNvfSAqRRYis2y9muysKCSLMaRveogI1+RzHoReNvkQInHXkFYagZijIIpSUbQFpSZhVGiYIFphPikgNvdoD5QrGJxHq4gtCFJraiGXnfs0sUgvET1quc1I58uf33q8PRnapqlA0zCCGrOg2UMiqHhtRh8VGBMhk0M22agFkAENiFic16AEIEVl6P83CNvPAUPSoHSyYkKn14GoqwVnLm1KWPvRQf/7csTugNI9UyytGRGKNa/l1aSZ6BQI02G5zNrfGrcoMrRk7VoIF38u0yZrwJVVJqpbmlEiy5wjulW55gSY+9jI/PnXUkNVzpNd1PEY3byU8lmNlXjv2zD2nxqsdp3zi2a9oqdU8ExG4gMIlhp8gRDBaICD3llijsZyl4f2KiBEBAA39F52VvVOIpSBw3ugSDeO/A1uA7Eth/GWTwegERJJEEHoQaTYDMM6IST4sjaWlj61QHYxbFtYGfO83bLy8cpKZ71BaXJWDlQOCYTLlBFRhIo8LtEkIgxby11HHrAYkQUJKka5Hv0Y4TU0pIcdcYhTVgECz4kgxcF6Td2sQ9Y4l7Nc/Pcx//X82zCAAOE4LXKGqKsNHRbBlp0bqQTm3WEz0ZijXc32q044VbJnuHNmTm7kZgh5Q1J6//twxPEA0nlVLwykz0JFq2XhlJm4MvUYzUZuS6RRKiFllmRUK7jarC1G8ty70bkx+1lnI0Um0lmkmU3rjSehnUmaldOkstIbKF4FVlEiGEL2i0vX+nIGWQ1riinNnXbm4Ox4u1a1snL+edF232t+vuL7a399p1p/nyvZb6Ya+nrubtuoTTkqgyQg48toFCFvMjf9rbdYFYi/0Ybo8jqQ9FHWnaOIVK0tjV53bMueHKxOSA3YdQSAQhaI2D8l0JMmQk0ycjQCAcLkCBcxQrax8tZJW3gmSELbTDjQImEZhVggSRRUTqCisU11k88UIsR1EeMNETaOl2mk7XcJCM6vE3kyfqr4xBLaLbty/p36UmN1kvPGp2mcFByoVY6H+lKlDZz6QTPiULnJGk9sxWyZNNStkpmQNIh11v/7csTwANGhSy8NGHHKerRlYaSaOb1e9p0BpfOjGQ/RhLpDCk9MB+XcISrFjC1TaJy8XK527+G1fATiinw6o9CqwjJHp0ENNjRnsFlhFBHHNK1XDdugQKdd3JhxtyKg9QjUyZD26mnDUQ4GgcBA8feo+TILGIAAs5QX9lJlC8Ii1k6n20U1ISBlAAAnsKDmSrrZSKksBkTQpQ9EhdqKPK6Ersj5KufWLUxRE/pLpIEyEskWgnF8tKuqE0lpPVs90G8cy0yDCiR8HOfRPdMzKMRowiPFyKP2SAgm7xPfbfD9k7qhcwqEZteHzlFH/H+R/2sure4g3d3vJyquzL2u2YzHSoI0hgoGsGVKlQ6F5BTQJGMaQoPISsAkADFyoIGgcBLaMcSWXK2qPI48/2DI+4D59jVPXo5ZK6sl//twxOyA1eW5KA0kd8naoqZhlgz4kxAjNnVidkwFzpIQNtSJwsdIzWmC5UIIlUhSZYUaUV1F0JpcoTI2pJ4j4+ft6loLKIbljJPbjg5Q4QQaiXo6bp6gapKaC25z9SVrFhnI1uQOgJ1jO178t7mW2HPJWWzKiE8vrxErXKd4m9uGW7w7fDv++MnmMd9rsmP0CaxWoh5/Z48RmQAAPccaFROh93GPrCQUpJ+HEtOW5Dov+0O6BHjwMBpj1lgAzCd5KaepGHyfV4MY98kcjMwZsJyim9E+7X0NoiqKhRFA9aGdqMno8VYRo9qV1ESIg9vRSf4kgmDChIYDYkWJCriQYIhAImWGFPGBlwUalaVMDuMbR7tnuUrg7CVXDELrLgQLaSoUNCC50bVyoIYkGxFpDBlnogMiKE8RDP/7csTrgNIJWS8MpM+ClzIlYaSaeei0OjJindKXb6+xWXnpsVHh7uPcK1RjyL4ATSoGiOYGDJvD7j5zlHKWSUiglIhJpp8YjPTnIhUIwfnvHcqcjwx2GQYgVeG9opU8Vy2O3Wh2/u/7z+omdnzE/t47yf251VTZvobE3VjzeudCwaOY9zLH6a5tn3f+1QQAAcB8WigIqhkcBEEY+mbFmXO7GH1WJGn3o4YcqOjwVkwAZ4PB0hlovngfDjWx6wZOrUBcOwnsiUsGZFuoEuJwBxeD4zAKDg3IbJKLHvmNFULK9s+ZWy8etPQwVZv+NVONeXPXc85yOhUQHACDhbSJR4VY4hAzTIxeDF4YQRYUqDhUKY5had2HAX7SS+50faj5iDjxuWOdXDsQ7dAl9V0H369vRnvM/YC0gHfI//twxOMAz60JMwyYb8Jrq+XVphnxRQzAFVRFLjvB0aj2STdItLDhYMUMSWKJchQiOaUHQImFoJZ9NWZEPqRMnpJFPJG3R0Z+xDuSpd6lp2LQTc4x3pKW9G0ehza0znMlhyb09JFxJmNTd4v+UefE8KLCeFF0ovALnJcM0877OsHtfnb+juufhv6lOVfzvO7//45NtQAVEAAZcZqgtPIFZcUCR5tGcuzOyuNRR44BlkZhggYBA1H8Dx+amQQD5o1Ezk8wsdRRgj4ptgn4a6Tc95JwuHdhhTyfqCT5iHXYIMlEKTV6RGQIDFR6RlA71XbzeTUzXTU3N3zDkmgRYTKHTQ+UGiJjRwuH9hkp8as6sRtfp8O6EqQPAMPWCZuhijGFRDzJaKqI/rTUdVuYYtiDdy4veAhb/O4xlv/7csTogNUFby6tMHHKDaCmIZYYqYTwN3aHTv9F001h26p7qD0DKHVUHXvGnHXchIglOhn6Z67GGoB4GVUQkK7V2pvbjLc4Phy5MsjeJQQ1HZI+gjuCgeAmP64/WIACAQOx/PE69MeMKTplh/Xo4qGLliRU7sUlN4IB7PkTZI1vDimrkBg00+JiclnSykRdM/ODAS1dDSw7OUXPDA+3TLVEFIdCA4TeYognaTB3r2cvzQ61aebLYNiYGZANJvk5NRzGKgPHMAABiPcDuWkZKFUy+y2m6rWhprwJCMYlRQFp0IRkJUaHepydLnuWnJjiqxkqnVpy6uwyu7ickiSevaChNQ+TSwWflVnhuaj8rlaFwqLGULGqZVFhdM8HRmAWjFyi6xQ81bkE1t2vkrRcREYGbdb2KABaABta//twxOUA0B0lMoyYb8NFMqVVpiOYh3aXb0qaCxix488zufCo3D9p6L8oUQDFQTIv0em4SuEY05hBbMyDqMotWoCXjqfE6+kUZONMlkSt0rA6jtFHDOuDPQWLopQ7VK1CAxrZdzSoNb23qjvtAQWM6N+aRjbvwRahHAZgoExKmfY+HUIIbUCIdri98sosn15CAdwAAAEw6Aiwb4MUQInI4joSRwH+skKT68h6dgQm16GLeoMULOTQl5K7lASZusYpJAmaPLML2Tc3Ybn/USimQZuTQWYKrbZsPM29ZZEU7JAYgRKmExPzExUWQKGPTeoMh6upCtCQ1cLdpFyM/2ztGhoCB8XCYq0Tgc6ccnTUHmGnNHKq5un1VgGQbYU3QmqHiJOCEPFoM2ZAmoxCMv7af53KShXZSCsLk//7csTNgI44qTksMMvCACimYZMN+HEuAgyiFZcnt7aqEF1xMH0SY4ydgkagxPSykD5eCIgOUmTEU3oV7VTeoiNFDsmZLT6m6jRPL3aCAAOpYd8xyJoJChwaibBK7AwjoIB80OBhLiR3DhBlSNUNdfV4WQszI5Da22ucdllMstMw3fXQ92pslQOXri5uyZ/+h5/5VQIQAAE1EdbK0HgTjQKVqZaz1Uzjw8rbOTRUVoQdGwJXAQjQhkhqDKaFmyZmiVCmXfPJGYs4hu11ptllH1W3LbdKcDc8GZsIzsrQJLg1nXwSGOaeRNmYZDowbZPiG6GRV03ZpTIodUmxoo7fm50y0yHJgRYoJWkEqM3i+QGPc2y+LgBaPakAhRAAIZFRIZVlTd2zOExJg1afZzOxF6Heo6WZjL+s5lE9//twxOcA0P1LMQeYccJ5MOWBlI45ZuWr+NWHZk0jhwMFaWEhKPFEiQUSJBREA05Flyxs1XolUkTdOJAwCSc1v55E1FiSOTMlBVb2qzUe1TMyajVHNWyj3mdfO1yJRrfla7Oa+dVehRKATMdNVJmY/VdV1WZRj5FVVVS4WW30odJgpa/D+/rGP9tgxpkQA/IZ5p2wmfZX1dhZ6JK6VhGOn16RDYRViaPrcuigSxPL9UGzUVCmFgvI3VdMbyOLIubZoKi6xJ9nUK6UEzmVKRJBErvqVIUWgik7HvLHeyzaotSme5qltpqCBZVL5FJFHwl2ouwVVZwRRcEZLHSU4YnJBgystdmBkxLDWsYkvoysfXS6lGEwvheKOChrsWwaKAECiyACIQpNcMrLvhXWjyx0fTqLtLNsTmzBrf/7csTlgJChVTMNJG3CYzukkYMOubIULrIV2Y0qkrbkJx5EaQxgCoJGvcc/VRTy4oWakqGcikTSoiUS04KOJdgUjlMAkv3RyrI52Ikc0FRx4x201HO9HW5HPwZGv6f//9nznEiqeTc7AyPfNzvjaaicvtr41kc8kfziQUl//veexIGRypVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBgaZChMhZGxax1NRdyLVUmoCpNIqQA0CIeKH0MEgUgFAp6MikwkGPMUlpqiRatoSGAV46J0bGyVromwegFCUAotKnnDizAo5I3KN//twxOkAEjWtCiYYeUoqtGAkxJn4nDiLEkpi8rKeEkTnOKTROWaUkCnqsJJWVeU7Widv/5piU/0xI1BIiYlJpS5kpMiUyzVAw8AlXrablaiDFJ5X/+0+HJSpsxVEOUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7cMS3g9J5lNikpMXIAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+3LEbQPAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7cMRtg8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+3LEbQPAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7cMRtg8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU="],"jetpack_andesite":6,"jetpack_brass":8,"jetpack_netherite":10,"tiles":{"grass_block_top":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAB90lEQVR42j2Tx87qUAyEzyOz+em9915F750NAiQ2IPFgvvpGyl2EJCe2p3hw3W7Xfr+fdTody+fzuhqNhiUSCatWqzabzazf71u5XLZCoWClUsn2+735fD6r1Wrmer2eCheLhQ0GAxuNRpZMJnVPp9MadDwebbfbCQQw6hlWqVTMrddrTYrFYpbNZoVQLBat2WzqguF8PrfD4WDX61WNgUBAIM/n05zf77dcLieKMGi1WkJnYLvdFoNMJiMQviMPZGRQ41arlQqYzv1yudjtdhMLnt/vt/39/QmRpvP5bPF4XN/lAWjD4dCCwaB0plIpmYY34/FYlHmmAQDqeK7X65LnmDaZTGy73UoztClEEvTxhSGPx0OMkAgTT47jh4LpdCptDIlGo7bZbNRMoWce7KhnY952HNOgiqOn00koFNIEs/v9rnNWCjsMZ53kA/YOBD6+Xi+Zwo7xhCaMAxnaNIOIdobCBCAHOtMYhA8Mgw2FIH2/XwuFQtKNNzRi4n8P0AldIkyo+MAZiISKd55hFolEhI5+MoDRjj1TBB0OWCuU0RoOh3XGO3eaSCVMYUWfo5GYkkiQKGII5+R+uVxKCjXIZQNI4J3A6b9AEVo9iqSNkNCI0wSJC0Mx0ls5LBxUSR5T0cz+2YI3ADM/n4+yQTP+kBXqMf8fm1m5bOHB3EYAAAAASUVORK5CYII=","gravel":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA4UlEQVQ4y3WTsQ7CMAxE/Z9dWRAbH0DVkaUj3fsBFXxh0EV61XEtQ5TY8Z19dlKXYWjP6dFe89zut2tfy7K0aRz7Lltndvz4CiODROpgJcLPErYcTDU6e5CTUtWBQA7fXUrKIUarYJPxWdefXhCUMkQGpnAqQGDZZxLe29bP2bNCs4Ai4BIAUshKgl2CX3p52byURVwlIEfpFQJUdcRVZqD0nIR33htfPhqXk1kTKJ/uKzVBpEoAOfDwlJPZF6T+PnyU/SX+a5Tr9vFmb4qS/Snn2ESQifa/QJCX6dnO/ojvXy+ZgQWvIqKzAAAAAElFTkSuQmCC","sandstone_top":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAvElEQVQ4y3VTuw6DQAzL/39Af4CBtTsrexe6tAMDSHzGVUHyyec6wylc4vicB/FeH+34Ptu+zffJ7+tc+h3n85p6HPj0BZwMBggngbAcvwkUBDKnJDGpmB8KgDiZAWpZftpQufySxlgtHglXdyZz3SgH9z8CgJxM5x9KcI2piHgKwxgdSSWZk/sY0wGCqqmVf9gD1zAtSe9RzZrLcn2BjWpFeZQsWXtjV1l/rso3LBIzO7kVSegEVLYbLcd/vzJfjjuABkUAAAAASUVORK5CYII=","stone_bricks":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAuUlEQVQ4y51SQQqEMBCbb67X3oS9ireeF1+w4F8rETLEUO2yh1AnzsSxSWyfre3f/Wegn5heUwuQtdaT4OkA77gI6HCvWYXXZU3usgFf6FeV0xonkAIo5vecL3wb5dmbG3AtkjrggtqXG4D4F6dAKaUBKACvleshnvzG8CgngX+58x0CbrP3hQ74zVOANS9S+8K9V6sooBZ6uMITp828g14+yAUfGCRapAK9QLGOkc+jLMSdv5qDpywcWbpt2r8russAAAAASUVORK5CYII=","polished_andesite":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA2UlEQVQ4T31SMQ7CMBDrOyvxASSmDCxIMAECIfUBHWFjQvwvyJEcHOfawUqu5/p8dxmerzl/P+/Mcwma5/3+mPOAy/l6yYfjqQIxkfap3pHb7lLljJvxLxCBgqh4m6YCzRUBJPEByiCQrG7UlYosOqBt9MgftMWuBe/diT4HAq47B7TPOwE3AEUgGjpwqyCiEk7fUOOA/apddcUB60aaIUYzWIrZSrcFraSrBPwdNALoxW27qMfNEKOJ+0D1CdNh+JB8C1oZwvq9W+Nav9EwiwCIsIdgDeBEvB9dm5AhVWCwswAAAABJRU5ErkJggg==","yellow_concrete":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAA90lEQVQoU11SixGFMAhjiWr3H0DbyaxO8EgC6L07DinySdLaM9o62zraTV/BM3f/FX60W/5sxmz388Uib0bAKZ5kZ4dHw+ZmNUmzWb1djN08RifzOM7dFj5vtrar4hJIZlA5mnFMmm+Ddc0WaNWpYYHDBDL9A1xmxad86eEFlvNCHz9qhDpl5BlDY4MIJdFg/GcqM2mCAcQDAY5U9vhcERs8D9KBhMqEfIUwxZGMJJ1K38lVmmQMwIq10AKPAFTR7HEDOaj6sYGQ8ChCys/jqYXSFA0FDti4VFOD6weM8oaUEOteMxDjl0l6vqV4FO+bA4EUPiDl8QeEq7Xpb7WlLQAAAABJRU5ErkJggg==","deepslate_tiles":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAsElEQVQ4T4VSQQ6AMAjjMbvurNedNfG6/39EA0lNbWAemm0ECu2w3vvtaK0F/t4aszHG7di3LQJzzsBxXu+dY56L00nMCx1gRCKABgyuMVwyAu6WkQQBikGgBeiWITxgc9igykg11NQ01e9JrJknCAmVXi3iyThmlVmrrp89yDRqUubL6wF34J+oFkplGkxafeVykbIRq4LMi989UO36jlWuRs1+gCcMD1ajqsFMgPgDPpGj2cHe9TQAAAAASUVORK5CYII="},"rotors":{"0":["iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAJBJREFUOI29k0EKgzAQRb9F0tLNXMbTCP8iHqAXCXga93qHrLIpOpt0VyQRcRro34QMeY/PQIBdSCaSCYa0+4uIWNhSoKpmQUMyiQhUFc657xljBAB47xuzdei7NPTdpV0U9hx8jdNpgzYfvFfbHgpB3Ew8brbnFxrIvVLwfLi6Sn9JCMH0Xw7hZZl/l1TBeT5h9S/+J0QPsQAAAABJRU5ErkJggg==",[{"name":"cube_r6","from":[7.25,8.75,4.75],"to":[8.75,10.25,11.25],"rotation":{"angle":0,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[7,4,6,5],"rotation":180,"texture":"blade"},"east":{"uv":[4,5,5,11],"rotation":270,"texture":"blade"},"south":{"uv":[6,5,5,4],"texture":"blade"},"west":{"uv":[6,5,7,11],"rotation":90,"texture":"blade"},"up":{"uv":[5,5,6,11],"rotation":180,"texture":"blade"},"down":{"uv":[7,5,8,11],"texture":"blade"}}},{"name":"cube_r7","from":[7.26,8.76,4.76],"to":[8.74,10.24,11.24],"rotation":{"angle":-45,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[7,4,6,5],"rotation":180,"texture":"blade"},"east":{"uv":[4,5,5,11],"rotation":270,"texture":"blade"},"south":{"uv":[6,5,5,4],"texture":"blade"},"west":{"uv":[6,5,7,11],"rotation":90,"texture":"blade"},"up":{"uv":[5,5,6,11],"rotation":180,"texture":"blade"},"down":{"uv":[7,5,8,11],"texture":"blade"}}},{"name":"cube_r8","from":[4.75,8.75,7.25],"to":[11.25,10.25,8.75],"rotation":{"angle":0,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[6,5,7,11],"rotation":90,"texture":"blade"},"east":{"uv":[7,4,6,5],"rotation":180,"texture":"blade"},"south":{"uv":[4,5,5,11],"rotation":270,"texture":"blade"},"west":{"uv":[6,5,5,4],"texture":"blade"},"up":{"uv":[5,5,6,11],"rotation":270,"texture":"blade"},"down":{"uv":[7,5,8,11],"rotation":270,"texture":"blade"}}},{"name":"cube_r9","from":[7.26,8.76,4.76],"to":[8.74,10.24,11.24],"rotation":{"angle":45,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[6,5,5,4],"texture":"blade"},"east":{"uv":[6,5,7,11],"rotation":90,"texture":"blade"},"south":{"uv":[7,4,6,5],"rotation":180,"texture":"blade"},"west":{"uv":[4,5,5,11],"rotation":270,"texture":"blade"},"up":{"uv":[5,5,6,11],"texture":"blade"},"down":{"uv":[7,5,8,11],"rotation":180,"texture":"blade"}}},{"name":"cube_r7","from":[7.25,7.75,7.25],"to":[8.75,11.25,8.75],"rotation":{"angle":0,"axis":"y","origin":[0,9.5,0]},"faces":{"north":{"uv":[5,0,4,3],"rotation":180,"texture":"blade"},"east":{"uv":[0,3,3,4],"rotation":270,"texture":"blade"},"south":{"uv":[4,3,3,0],"texture":"blade"},"west":{"uv":[4,3,7,4],"rotation":90,"texture":"blade"},"up":{"uv":[3,3,4,4],"rotation":180,"texture":"blade"},"down":{"uv":[7,3,8,4],"texture":"blade"}}},{"name":"cube_r9","from":[5.25,0.55,5.25],"to":[10.75,2.05,10.75],"rotation":{"angle":0,"axis":"y","origin":[8,0.8,8]},"faces":{"north":{"uv":[1,13,5,14],"texture":"blade"},"east":{"uv":[1,13,5,14],"texture":"blade"},"south":{"uv":[1,13,5,14],"texture":"blade"},"west":{"uv":[1,13,5,14],"texture":"blade"},"up":{"uv":[11,16,6,11],"texture":"blade"},"down":{"uv":[16,11,11,16],"texture":"blade"}}}]],"1":["iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAX0lEQVR4XmNgQAKxsbH/QRhZjCSQk5PzH4TRxYkGaWlp/0EYXRwvADkZZCtIIzJNkXeqokz+gzC6OFEApplsQwqC9P4jY3R5giDRW+8/MkaXJwgoNoBiL1AciKOAdAAADvxRCGswUpkAAAAASUVORK5CYII=",[{"name":"cube_r6","from":[7.25,8.75,4.75],"to":[8.75,10.25,11.25],"rotation":{"angle":0,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[7,4,6,5],"rotation":180,"texture":"blade"},"east":{"uv":[4,5,5,11],"rotation":270,"texture":"blade"},"south":{"uv":[6,5,5,4],"texture":"blade"},"west":{"uv":[6,5,7,11],"rotation":90,"texture":"blade"},"up":{"uv":[5,5,6,11],"rotation":180,"texture":"blade"},"down":{"uv":[7,5,8,11],"texture":"blade"}}},{"name":"cube_r7","from":[7.26,8.76,4.76],"to":[8.74,10.24,11.24],"rotation":{"angle":-45,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[7,4,6,5],"rotation":180,"texture":"blade"},"east":{"uv":[4,5,5,11],"rotation":270,"texture":"blade"},"south":{"uv":[6,5,5,4],"texture":"blade"},"west":{"uv":[6,5,7,11],"rotation":90,"texture":"blade"},"up":{"uv":[5,5,6,11],"rotation":180,"texture":"blade"},"down":{"uv":[7,5,8,11],"texture":"blade"}}},{"name":"cube_r8","from":[4.75,8.75,7.25],"to":[11.25,10.25,8.75],"rotation":{"angle":0,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[6,5,7,11],"rotation":90,"texture":"blade"},"east":{"uv":[7,4,6,5],"rotation":180,"texture":"blade"},"south":{"uv":[4,5,5,11],"rotation":270,"texture":"blade"},"west":{"uv":[6,5,5,4],"texture":"blade"},"up":{"uv":[5,5,6,11],"rotation":270,"texture":"blade"},"down":{"uv":[7,5,8,11],"rotation":270,"texture":"blade"}}},{"name":"cube_r9","from":[7.26,8.76,4.76],"to":[8.74,10.24,11.24],"rotation":{"angle":45,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[6,5,5,4],"texture":"blade"},"east":{"uv":[6,5,7,11],"rotation":90,"texture":"blade"},"south":{"uv":[7,4,6,5],"rotation":180,"texture":"blade"},"west":{"uv":[4,5,5,11],"rotation":270,"texture":"blade"},"up":{"uv":[5,5,6,11],"texture":"blade"},"down":{"uv":[7,5,8,11],"rotation":180,"texture":"blade"}}},{"name":"cube_r7","from":[7.25,7.75,7.25],"to":[8.75,11.25,8.75],"rotation":{"angle":0,"axis":"y","origin":[0,9.5,0]},"faces":{"north":{"uv":[5,0,4,3],"rotation":180,"texture":"blade"},"east":{"uv":[0,3,3,4],"rotation":270,"texture":"blade"},"south":{"uv":[4,3,3,0],"texture":"blade"},"west":{"uv":[4,3,7,4],"rotation":90,"texture":"blade"},"up":{"uv":[3,3,4,4],"rotation":180,"texture":"blade"},"down":{"uv":[7,3,8,4],"texture":"blade"}}},{"name":"cube_r9","from":[5.25,0.55,5.25],"to":[10.75,2.05,10.75],"rotation":{"angle":0,"axis":"y","origin":[8,0.8,8]},"faces":{"north":{"uv":[1,13,5,14],"texture":"blade"},"east":{"uv":[1,13,5,14],"texture":"blade"},"south":{"uv":[1,13,5,14],"texture":"blade"},"west":{"uv":[1,13,5,14],"texture":"blade"},"up":{"uv":[11,16,6,11],"texture":"blade"},"down":{"uv":[16,11,11,16],"texture":"blade"}}}]],"2":["iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAFhJREFUOI3t0yEOwDAIheHXZMFywnc6DrXeAVWLYW5p0hqyzPUzBMHvACYkk2Si4JoXVa3croGIKAcayVRVRARE5J1jDACAmbVy9Th23L30H1u9398jv3gAGXYbl/3EdqwAAAAASUVORK5CYII=",[{"name":"cube_r11","from":[7.25,9,7.25],"to":[8.75,12.5,8.75],"shade":false,"rotation":{"angle":0,"axis":"x","origin":[8,10.75,8]},"faces":{"north":{"uv":[3,3,4,0],"rotation":180,"texture":"blade"},"east":{"uv":[7,3,4,4],"rotation":90,"texture":"blade"},"south":{"uv":[4,0,5,3],"texture":"blade"},"west":{"uv":[3,3,0,4],"rotation":270,"texture":"blade"},"up":{"uv":[8,3,7,4],"texture":"blade"},"down":{"uv":[4,3,3,4],"rotation":180,"texture":"blade"}}},{"name":"cube_r12","from":[5.75,0.75,5.75],"to":[10.25,2.25,10.25],"shade":false,"rotation":{"angle":0,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[4,15,0,16],"texture":"blade"},"east":{"uv":[4,15,0,16],"texture":"blade"},"south":{"uv":[4,15,0,16],"texture":"blade"},"west":{"uv":[4,15,0,16],"texture":"blade"},"up":{"uv":[8,10,12,6],"texture":"blade"},"down":{"uv":[8,11,12,15],"texture":"blade"}}}]],"3":["iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAJhJREFUOI3tkLEKwkAMhv9KOdElHVxEXy3voiDqQ3S79s0UF5EeQkuzxEk5PJALgpPfEhKSj58AEcyszKwwUMYNEVluU4GImAUFMysRQUTgnHvVEAIAwHtfmK1NW2vT1lm/SOz740H7YcR8NkU/jNhtNx8TlO+D0/kKALjhnpU2EXTdJevwycS0nZOgqpbfCdarBeIn/vkBD4d7MfObWPWsAAAAAElFTkSuQmCC",[{"name":"cube_r6","from":[7.25,8.75,4.75],"to":[8.75,10.25,11.25],"rotation":{"angle":0,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[7,4,6,5],"rotation":180,"texture":"blade"},"east":{"uv":[4,5,5,11],"rotation":270,"texture":"blade"},"south":{"uv":[6,5,5,4],"texture":"blade"},"west":{"uv":[6,5,7,11],"rotation":90,"texture":"blade"},"up":{"uv":[5,5,6,11],"rotation":180,"texture":"blade"},"down":{"uv":[7,5,8,11],"texture":"blade"}}},{"name":"cube_r7","from":[7.26,8.76,4.76],"to":[8.74,10.24,11.24],"rotation":{"angle":-45,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[7,4,6,5],"rotation":180,"texture":"blade"},"east":{"uv":[4,5,5,11],"rotation":270,"texture":"blade"},"south":{"uv":[6,5,5,4],"texture":"blade"},"west":{"uv":[6,5,7,11],"rotation":90,"texture":"blade"},"up":{"uv":[5,5,6,11],"rotation":180,"texture":"blade"},"down":{"uv":[7,5,8,11],"texture":"blade"}}},{"name":"cube_r8","from":[4.75,8.75,7.25],"to":[11.25,10.25,8.75],"rotation":{"angle":0,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[6,5,7,11],"rotation":90,"texture":"blade"},"east":{"uv":[7,4,6,5],"rotation":180,"texture":"blade"},"south":{"uv":[4,5,5,11],"rotation":270,"texture":"blade"},"west":{"uv":[6,5,5,4],"texture":"blade"},"up":{"uv":[5,5,6,11],"rotation":270,"texture":"blade"},"down":{"uv":[7,5,8,11],"rotation":270,"texture":"blade"}}},{"name":"cube_r9","from":[7.26,8.76,4.76],"to":[8.74,10.24,11.24],"rotation":{"angle":45,"axis":"y","origin":[8,1.5,8]},"faces":{"north":{"uv":[6,5,5,4],"texture":"blade"},"east":{"uv":[6,5,7,11],"rotation":90,"texture":"blade"},"south":{"uv":[7,4,6,5],"rotation":180,"texture":"blade"},"west":{"uv":[4,5,5,11],"rotation":270,"texture":"blade"},"up":{"uv":[5,5,6,11],"texture":"blade"},"down":{"uv":[7,5,8,11],"rotation":180,"texture":"blade"}}},{"name":"cube_r7","from":[7.25,7.75,7.25],"to":[8.75,11.25,8.75],"rotation":{"angle":0,"axis":"y","origin":[0,9.5,0]},"faces":{"north":{"uv":[5,0,4,3],"rotation":180,"texture":"blade"},"east":{"uv":[0,3,3,4],"rotation":270,"texture":"blade"},"south":{"uv":[4,3,3,0],"texture":"blade"},"west":{"uv":[4,3,7,4],"rotation":90,"texture":"blade"},"up":{"uv":[3,3,4,4],"rotation":180,"texture":"blade"},"down":{"uv":[7,3,8,4],"texture":"blade"}}},{"name":"cube_r9","from":[5.25,0.55,5.25],"to":[10.75,2.05,10.75],"rotation":{"angle":0,"axis":"y","origin":[8,0.8,8]},"faces":{"north":{"uv":[1,13,5,14],"texture":"blade"},"east":{"uv":[1,13,5,14],"texture":"blade"},"south":{"uv":[1,13,5,14],"texture":"blade"},"west":{"uv":[1,13,5,14],"texture":"blade"},"up":{"uv":[11,16,6,11],"texture":"blade"},"down":{"uv":[16,11,11,16],"texture":"blade"}}}]],"5":["iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABkklEQVQ4jZWTvUsjQRyGn4UpVuMXQVCxyIqKLEFBxVqwUbAQveawuuKwMZ2Vf4GFH5V2FlZiI+I1p43+AcEUhmVZJCQxHNeEJavGXUEYi7hjEhKNb/MyMO8z7/yY0fxkQh7splnfGCd023KZXJwiyOWwLZepX8cagHy5lgA83BDkcgAI3TAYHipQ7Ve7afJOmUy2RLWC21Nsy8WMR5WLkFTtcwuDNQ04qQB0w8CkVsK2XDLZErYVUX518a9xg3dg3ikDYMajaOG9gttTANpm9rXU0apsNAM/mZAhTDcM6JpG85MJOTp/CMCfvRW1uZFSR6sKELYQtuUC0N/dgRmPNsuq0PLWuTpg5+esFGY8yt3l70qlb2p4qAfRNrPftHK96ocK0HIY4GxzSc0gNhapAPxkQuoTP9Qjqb/nVxJr2x4DvX+Bdv4XPZ5c2XTzSMyQjw9eLaBYuAfgyfUIyh7P/mtTQH0YQOiRbrX4LFytzq6PjMgXHPrK/Tz7rzz6xZYANQ0ON6fV78o7vWSyJVKO0zLgDYguzZdsloHZAAAAAElFTkSuQmCC",[{"name":"cube_r3","from":[5.5,0,5.625],"to":[10.5,6,10.625],"rotation":{"angle":0,"axis":"y","origin":[8,3,8.125]},"faces":{"north":{"uv":[5,0,9,5],"texture":"blade"},"east":{"uv":[0,0,5,4],"rotation":90,"texture":"blade"},"south":{"uv":[5,0,9,5],"texture":"blade"},"west":{"uv":[0,4,5,0],"rotation":90,"texture":"blade"},"up":{"uv":[4,8,0,4],"rotation":180,"texture":"blade"},"down":{"uv":[8,9,4,5],"texture":"blade"}}},{"name":"cube_r7","from":[1.51014,1.26651,4.625],"to":[7.51014,7.26651,11.625],"shade":false,"rotation":{"angle":45,"axis":"z","origin":[3.75,2.375,14.25]},"faces":{"north":{"uv":[16,5,11,0],"rotation":180,"texture":"blade"},"east":{"uv":[0,10,5,16],"rotation":90,"texture":"blade"},"south":{"uv":[16,10,11,5],"rotation":180,"texture":"blade"},"west":{"uv":[0,10,5,16],"rotation":270,"texture":"blade"},"up":{"uv":[0,10,5,16],"texture":"blade"},"down":{"uv":[5,16,0,10],"texture":"blade"}}},{"name":"cube_r8","from":[1.51014,1.26651,9.375],"to":[7.51014,7.26651,11.375],"shade":false,"rotation":{"angle":45,"axis":"z","origin":[3.75,2.375,14.25]},"faces":{"north":{"uv":[10,15,7,12],"rotation":180,"texture":"blade"},"east":{"uv":[10,15,7,12],"rotation":180,"texture":"blade"},"south":{"uv":[16,16,11,11],"rotation":180,"texture":"blade"},"west":{"uv":[10,15,7,12],"rotation":180,"texture":"blade"},"up":{"uv":[10,15,7,12],"rotation":180,"texture":"blade"},"down":{"uv":[10,15,7,12],"rotation":180,"texture":"blade"}}},{"name":"cube_r8","from":[8.48986,1.26651,4.625],"to":[14.48986,7.26651,11.625],"shade":false,"rotation":{"angle":-45,"axis":"z","origin":[12.25,2.375,14.25]},"faces":{"north":{"uv":[11,5,16,0],"rotation":180,"texture":"blade"},"east":{"uv":[0,16,5,10],"rotation":270,"texture":"blade"},"south":{"uv":[11,10,16,5],"rotation":180,"texture":"blade"},"west":{"uv":[0,16,5,10],"rotation":90,"texture":"blade"},"up":{"uv":[5,10,0,16],"texture":"blade"},"down":{"uv":[0,16,5,10],"texture":"blade"}}},{"name":"cube_r9","from":[8.48986,1.26651,9.375],"to":[14.48986,7.26651,11.375],"shade":false,"rotation":{"angle":-45,"axis":"z","origin":[12.25,2.375,14.25]},"faces":{"north":{"uv":[7,15,10,12],"rotation":180,"texture":"blade"},"east":{"uv":[7,15,10,12],"rotation":180,"texture":"blade"},"south":{"uv":[11,16,16,11],"rotation":180,"texture":"blade"},"west":{"uv":[7,15,10,12],"rotation":180,"texture":"blade"},"up":{"uv":[7,15,10,12],"rotation":180,"texture":"blade"},"down":{"uv":[7,15,10,12],"rotation":180,"texture":"blade"}}}]],"6":["iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAJUlEQVR4XmNgGAWjYBSQDV6/fv0fXYxoANN848Z18g2hSDM6AAAPUA6NYnui7QAAAABJRU5ErkJggg==",[{"name":"cube_r9","from":[5,5,9.5],"to":[11,11,11.5],"shade":false,"rotation":{"angle":45,"axis":"z","origin":[8,8,10.5]},"faces":{"north":{"uv":[10,15,7,12],"rotation":180,"texture":"blade"},"east":{"uv":[10,15,7,12],"rotation":180,"texture":"blade"},"south":{"uv":[16,16,11,11],"rotation":180,"texture":"blade"},"west":{"uv":[10,15,7,12],"rotation":180,"texture":"blade"},"up":{"uv":[10,15,7,12],"rotation":180,"texture":"blade"},"down":{"uv":[10,15,7,12],"rotation":180,"texture":"blade"}}}]]},"range":{"modes":{"bf1:liu":{"burst":{"damage":-5,"rpm":240,"head_shot_multiplier":-0.25}},"bf1:vg15":{"semi":{"damage":1,"rpm":-311,"armor_ignore":0.05,"head_shot_multiplier":0.2}},"bf1:zk383":{"burst":{"damage":-1.5,"rpm":206,"armor_ignore":-0.1,"head_shot_multiplier":-0.16},"semi":{"armor_ignore":0.05,"head_shot_multiplier":0.1}},"tacz:b93r":{"semi":{"head_shot_multiplier":0.25}},"tacz:fn_fal":{"auto":{"damage":-2,"rpm":300,"armor_ignore":-0.1,"head_shot_multiplier":-0.3}},"tacz:hcar":{"burst":{"damage":-2,"head_shot_multiplier":-0.25}},"tacz:hk_g3":{"auto":{"damage":-1,"rpm":200,"armor_ignore":-0.2,"head_shot_multiplier":-0.25}},"tacz:hk_mk23":{"burst":{"rpm":250,"head_shot_multiplier":-0.5}},"tacz:mk14":{"auto":{"damage":-3,"rpm":380,"armor_ignore":-0.2,"head_shot_multiplier":-0.25}},"tacz:p90":{"burst":{"damage":0.5,"head_shot_multiplier":-0.25}},"tacz:qr_24":{"burst":{"head_shot_multiplier":-0.25}},"tacz:spas_12":{"burst":{"damage":-8,"armor_ignore":-0.1}},"tacz:spr15hb":{"semi":{"damage":1,"rpm":-400,"head_shot_multiplier":0.25}},"tacz:type_81":{"semi":{"damage":2,"rpm":-330,"head_shot_multiplier":0.25}}},"parts":{"3949560362":"SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAyAAAAAAAAAAAAAAD/+2DEAAAMEIdWVMSAAf8s8HcegAEAAGu2vfgJAkFhOCAHBEPHNbXmYIAgKCRi10aMUEjHnvr+a6NGjb2CNGjnOc10aBAgQQzzRoECBgMcTg/B/iQEAQBAEAfPygJg+D7/BABg+/xOD4EBAMf/+Jwf/xACAID4hQm3XLZZLbW4hCWU212NJhHidbiL06WHSgjp+iRjPGwA4emCUTyOBqwwVEM0QK3MEYsYIYpnCFZ4vaqBAwOMthylQbI1IRjCR7HNaq0o/wlRFDiIM/u4FoiE//FDXpWitdZ/pIp3uKp3jn2WeVniLX5+0TT///UfYqzGPttX7pUMgxpkC0ACbYdCEJ9PE7L/+2LEB4BOYPlvnYMAAeMjbOz0oOj2Ubi/FY9L7sM3vcElpoMc57zqUVbemk9Tc/b+s0tiU/zWZb5gsrY19nuq9inbdz737vlZRrbkosfRZwk4tyn+opGlJSlOmHsB0CmhUKGmCojRwDRd3OjUmfo6FaKBDU2p/+/vDBBgRBBIRHR8EhVZCk0UQbM2cE4uGl8YZqZxDSVX2hRrWYNYkSDIjjFGGH0Z0NuItqr7q52WHurum6Od5jaIS+ftPJD0MqXKmHxKxxcQhwsLS8rWTaX1q2PShouGyB0SlwyaYITgChYeBdqLr5JND2IVEzLsr2e3oQ0JE4iD7OI/yfJ44TJinwxGSi2J//tgxAoAzpDpYoeYcMnroWvQ9hjYQoNTMDNCRxxwFhajfmpue7yBucW9F4fsbI2U0IpAzTh4/ZnG05DOpNqUOcc3BBRYhg1HCrFaigsA5BaFZMdxpILBA+/YUz8ZG5KEGZJh7yVv/9//n2TdVt7q8N//y68VoQ5ZtFhAWk4xJZCVFKhj5wNRsB1QIxgclZwk69l1GZip30y00Qz3vd9V5a+ym5kdph/u5TN9Nee8veZ6rIudb1iZIBBW1OWqDSdXkFlmGArInBZENhMJlAmXJaLBoWSDqjhUspBcExa5rTJJ+qEp4kSUtzhSYLf6k/u9apEm2kUBUB4yHEGY+rAkD0kMkZcS//tgxAoAzsEDXIYNNwG8oeqU9hk4B1Sk/2dQTldDZ5aotrr+1shPi4ESE7oxHkxkf7Mq5F26if5yrntc1ltJocYV6bVPBZGGTgmERoqSiIXFLkRE2hDx8UwRFZqxSoCnVJUcPEmEoVUmOegS67JK5TxKyS1v3+kcgnCHJ4e5OTYdk9MRWmIKDtxNHU6jhPT1njpde+Vqc8uQiUZQHQ5H0VTFa8a3CWV8d2+ya7y115P3Prfc+T//FetzS2x2lExFKaYOgFC5T3vX6V0cmd8Opk3v/8o0VSJR1Iqcc7F8S2eRd0oR28tVBDrTRAAhSCluI+rHSsMxJUkzm6i3ymV9FEFEwXTS//tgxA8AD3j/T3TzAAoDsq83EqACNpIlMcFkFlUSRnkjDquZc2zWHtuO6VOf23Zzzm5Hmrz/vFP2eNjl35kw7t1PFQXSTQeyE7svRDJlXGjWtm2pFG89uGDZiQ6ywlT1c4bjWXKKtNOftv/Ff//b/7u/8bUSrVtsdRjNQiDZkUDHnEjpgOvGYoSWNkRIvSwmj8YjMBYJDGEIhyYF8ei1JnMOOYWzLFyRVdzUHpEco3IGRjSxCeYbeZd1dHmvU5Zhh7VQ8kV7/WqZx5yvS+yv2OdlTXtz1rYjLjwbkBIixXG/T////Hhw8UWFnlCRCSX////8opZ5mFdZVWZ0RY4kyCpEpdy+//tixAiADvWDffjFAAHYtOwzmHAACh758sOh2QDmFDe1SudwTCE4jJVUwvJypChSWKhfIa4qly5MYAFIR4c4lE5mF0n+/22bUkH21VK+rmv1mfNoebaxuh66LNVR63KvjRV8wyUI7dSMhuYRNfr1OOr7UtfIEzwy49//TrbftY0IAMLwmHwLg/JIihwL9IIoMh8TRHSgJQnLjojHqbLKROOqrH5rG5xgXDhJGphtjbOx6oaY9Waf9bMaEyOcaJhKd1Nb30OTcj+ysvfNJW3oKgdG6zmdqbbuihENgfCUdb/ujmOdR//Rzex3+2cNv5Zf/6Kx3zssoAAQySEok3ao0xE8aRbqOv/7YMQKAI+5xVeHoK+BuyeqkPMKOJkecTk3R0tT1Ocvx0KrTBnVWbwjiwA4lsUKHrVRs01FrC3evSio4QAEWoEhNzlQjvylM7HugDGVvmuJLIRWudVVxodF0fUPGKuVDPMsATuBRZ9l+m9y0f6P1m9/ojXlAEosZ/+oidv/7abInWmQUJoGixl1XB/p4nBvF4SZ1ryziKzwGRXv+gztHdMkppPeSZR4ENJBCF5Z21u5+aTPAZNf7ns/eE3/vZ5wK3w4BJPk3u9/1UhgJncdzpnIiXu1Cotl7BhXKWjt+j6FARNe7b/W/+8RBT8TPppkIwoEAFm4r1zjbL/F2mWQXai2Bso4wv/7YMQLgBARq01sMO/B1ibpLPYhOBe7BHWcWlcLqw9BspSnKxpcyhPHR3RaYy7ZkswS1kuWpL+Wti57eEEFAZPTb61ybfD1e+2VjpqM045kLdjq0NuoijU9kvZFarSgaWxyH1tr1be2phxxhd9Ptbs3//1I//fm9Ch/6f+GvoLZFAAATogNJBEaVJPT0JOfjGB0rnUIilQcVES2hfZWFNQfGR7RpbY6Kp3crPnsB4YvrWD3zWujpmSRZ0KPc3m9bQ1l++Hi1ZI0u4/17iSA/v+2mr+e9ZLxZudZ+Ihpjnnvr56vsoEtnof+4cGu2RkqU/Wj6e0YRAAARk+BVjJXJuknLoh55v/7YMQIgQ3RN0MnpK9B/xpo4YSbSNKGMZ/m4hK+zK5HB5Zp8FA09ZZVElDToqRwipKlBGwbRQlW7ffVWi4TZLor1HM6tW5YqPNu4wriTGTdwMblqzejIPDxSLWiJbWzVXea6xguUwr0t7n5DdJdVlFP3sdBOeCmJqrigFHVaDWODI4wKG1+S936t2USp9pM3ORRqGJ1w5Oudm7KG1QDr6ZKpesI3ButMvxd70MEXe7SSagD0w84kbo+THW1CQRnDJPaEThQhHiRdHr0CqPU+m1bXUXHpu8fGtDwD6omIBOTWBQsDAkBF/UNFv/l/0/dMfZ6KqAES2AAASlKZgPABKp4NAfikv/7YsQJAA1wZ02mPYYJmJmn4PSNsBiJGzB8qRuDy0pOHzl2jTZivMVLScsyVXUzztNJMC5t9Y0huWxNmZ5+LE3uOkeC9knwbciKZ8rs/W++mqObd4l/mt7/+m2x39R2nO/+X2T6b9x2/n1u3u+hYEaUBDO0JALgQsvBhD/UTg0HG21OdGrh9KCQvUECvlbCdMG2pQIWZNlxlEGuyGUE5zRdqgQEAqhmKcN/X+RLSg7TW8TluRV/IEKPAsIk3AaeEtEiVMTvOlQfGMcgp8glze/YadCHbQGnJECAyMqQlhc0shBGidv0Ef0E4ULbWXpxjEjjiKRKSMHGpOUll6ixp92+HGWx2z3/+2DEGIAMjIlBh5hvQaM0aPTxljg9vd4R8lVhxIWAJ+OALxYek6FQ6zG9OpqQAhaVh5FEWrLQdesBnD6WvLXsuS1lV1pTWGESaS7QsBxtyMnxPjqIMWAmpLmZUGicKQU5Ci+KLZ4s0dr3mMFBHkM5pSPKVjTDhGEXce2srxyVmZnhsffspboxt+23Zz3tLmo963KrWllvKiflSS0qsqpS2wtYlqlWt6foj23uvtp+tAmqNUWdiIL8yfDgB50rDsTxJPEBkxLMUClpyi4A7iiiw27EIkhcpoOjnN+f5/zykXTSenk6MJCgAOWgJvKGAkKAhqjBc4vvvTlLUy805f79nLpBIin/+2DEKYAMcOlHhg2PgZ+tqbDBnfA55BOLe/plzHoD2sPifd/+ieZ3xpV4H44jcG7gNDEfR1YaMj8dHDqNtGCu64/UCEXkMK4KIiFtg9r0olPf5ba+k1/yhIfHSBHHEcq3t3/u1kHUb9TpjngYIqInUyq90TTf10f1ZrUrnsaSRizlDj2Kq107D3//62UVmn9/mjVgKcTeLWozjORqLmhzIkVajHBYUTkrmKka9A5jUEGFGRxQHPpysWgPJMhZc8s0whaUwhm8/hsbe8IcMoh2SnFdbXzUdKFFT/WcIAD3daOMnqcPhhIWWEUkGtRuPmwiLd//V///rTSUkjKThQKCRhERTRL/+2DEO4ANOQNNp4zxwc4tqjSXq8CPSvIZ7z5m762OXX9/Z5LljJQVgYJ83VViNT7mQhddisj2KbGz4bKi+1eSgYejy/jVRAs56KtGsMqugzTv4hlLUnoRkQZhbH7PbT+LSNOVXZ5iTGRGW++r1oa6nNt6r5hxQkM///qVrtksiaKgJKBwDeVrghSpTikSNXFnOyGZDbbMKWXJk2pppm8zZIu7H9lNTJ1RRLhRHoXkjAYQ+aB/Ka2fQqSoopGQ+D8WnlvPqddH1brTeO0+ZXX/6Zov/3mDlN6S8YwaAbOAAwQd5ucq4mNbUQvE+M0vhdjTLioC2tx4H7c708fjOtRLRsOKMKH/+2DERIAMqR1bp4Ww0auuK3zxqijAcZo1NfQWzDqmugFSkqrdl9iVQ6GCJDcem2QxUWshH5ARe3v/+5FNb/84//+VZTTDyNTHWp7K6shEyosxLpo5iMLYtkxL9SqHaGmphV3gax8uJfR/m8dJCzhTU7Az3OJbVWWRSvmdlgmmMEUWJiahs2J7jmlKGmWsXUxPdfX7bhIEVV1rzXOwDzNU61///ozBSClr5WMrQwikrTN9GpK31q313+y1cyOVBgEe19Pv6mNUhZhjVtsFKJVkyQhCkWnUc7PI7EzBTqsRyNb27yxWsXVNQVdzreSKyip0M1E/NWzP2M2zd1AmGhxKjdc/U0n/+2LEVAANAW1Rx6BRwagtaTzxqigezG6tp/0QgGZrGmJrpnGC2m/9zFu5zpVtd0ojks9W2ReqTiYQIWR//+ktz3+NttgFQpguwniNL6fpqR1CerS7UBfXNYRzGcgiSla70jbLefy8zzI3Hd/c1r2zT/2rIymIqgfRE2U9S/RWcYqZ9K//66RkIE66LbrorS0BzVK+vXW6nUynW1abad1oKr+39zpkkDLJtEo2kWrBq8WwDgMQWLIfHQuWiMZng5k4sol7nBiJnctrUNGO44DGkNiBGpHf/jFHws4DhChM5tvzSdCprN/utfZzzCYKQvb/zofNf/71W9K+maiuak5jnZmW1LlS//tgxGOADPVtQ6eZr4Gjreh0waopznf3uVod73q9ikRb3yQbKScUeBwgBRGRBgkwwDoCMoYEhsAcdXCqCGqgSpWQsIguBDciK6iYORDSXSpkMqFc5g7O+cXj2QDkwO+P2NZjTpimXjlISzMwfWfEWqbW0z/fWCnbJEETpeO/dvGLnXzcqnoaVuf/9s3E9EAMbBh1wCUyZl3FHGgyg+tACJEEF+GPSA0gdABohSjKEIcXxBOKqYTBWWWMGBk5FgVwVM69yXjkveVtabs7yKMzNVePOU7Z6mhcmsYf9UHqK5qsc9VVuuumjVJWX0q1Xc4Ilx+nYGULzs8hOwbck6qxneitFYOg//tgxHMAD+EBQyyw0YGRoGgk8ynwQLUESo/R/A3ToQRHu0+dLMjGXcm1OC4exwfi4eo8ONWZSbg6bZFkll7WKSKKVexrbwPMmweupXmu5JFp0leoqNY5RNJnZ/8muP/+fpAPAWCNZXelbiTjx85ICqbhRiHKMVOV2RdDWsoACEiaURWRVJFckisjbJIAXssxTFdBZMFVodJCslWFIhwwgpIgHvBEjQlyneXRHHqsBnE/OJZFvTh5DCOtDGBXoe6NI50+oyWjjO01Ek5s8CAXVXsCFxyEsjnOd6Hv0YSV8/QhHl+MdiiMSSWkdSlCwGGw5Yz9b36WrMuob9+rF25ua3H3Df7q//tgxHkADUkBONT0AAMHJWb/MvAA+eGY3QmrET0iq9+rIUKLlm7CbWc5vrG7a7Pj0vvPt+xVJYIJ61ynXyQ5SyJtxRnW9U7Z/jN3/Uq5yFE2JJdmZYhmZ9dJW43GkAH3TQbA+ZalrAKM1dgMAx56ERgodTBQ112uNRPBPU/DnL6bIRkHSTshCEHWfpeyxD0Clq1F3UrgqEanzKRqCOomqyqVa0P1etvWKG2zna8P5rhq1WpTwZYjxnhYw1NqsXDGpMzwaTvYG58TvqxlIxpxJZgPpWqE/riPTW4Pni3l3Ggtji3rhTL64Ty7XDc3u431PjyarqJu/180xnVMXprc029RZ4lQ//tixFsAGKVbO/mHgAGloCXjnoAA7Nw533XaBi2C3/LP///GgmVmBBAh6AMBYiSmMQhRmI8VFi+ppgequUIiBFEeJyhHFlKl4pS+meHSYyTbppv+rmq+e64gfVcfUWxv3UfMf3xvw6v1TzExHN31v3XwS0YRc48R+pA+MkXuF6C45Q9zPVRvO2vtX1+2tQQIkLIMwu4yyfSEHE8PEndpFWfiJTjG1MJbV0dKDEgjmjemja5tQ7mju4suiQylRCWpvHiI5ZoSAooXpOGmAN5oTLEy3k3w8fOXVyV5N53SLkY+oGnPnaBf21Uvqt7d0Xdt/XfsSBiiMFB9H6pjCRy8XE421Pow4v/7YMQ8AAy0jy8HpHBBnhbl4PMN6DjTq4Q62z+aJJLEJC9xsv6YmUk5+U5CQzXql1m9AVqAAAIL339l552SHYeVcQcW4FSALmygscbpMXLGv1Q/KuNkFJNsW9ZpC0K0N0NqXvZza//ZduSqAIUbYAQFQ8HKpTgOdGGyeJb21EsC5ZmxPIVEctLtReJmH8REsYCGHRuD492e2ytrKW+aU7AGC456Uwhrm3Xt8aKUyBQkcrtZ759lEAsZYkMSqBCOMuc44wQiodMmQGZNXvNgJ05qx4cYuwzUvN2MYi9C45EvSNoychYf6tJyXFTIXFDYFwDmeLKEE6IwRREaG1TlK3NFmqNLBf/7YMRNAA5o1y9nmLGBfqAmLPSNmHxKYUQ2yqxkczSLBLCcoxFnCWchr+pQ9vjHVmdJo2sfPXjGfDPomeMEGEzr0b1WoWyaf2Mt////0SAUYyAIAXiYIITi8/EQFA8MTFokDuHp8QlL0pBIGs599NOIDd3LD10QlNRlMuLxCZx+NJ5sXrlHMzldufuT2/E8rCu5y5jwwoMBEebLnjwEYy280EhMFhzjNy3MDZy9t8YBCi2pT0AoGEgAzeqi+qUEaG8CyBXl4QSjPwtxzK9WxVJpf1QlS0j0vNH8omh6osFBHg6kZa5KOyTvqyCDBErcbyh3u3Szyz+HlSWjGRNi+diNd8OrDf/7YMRbgEzU4y1mGHCBihmlbPMOICgoDS3HoiW6lNTqSsrrT//3dKoFAAGCVYP4Zw7yWplNrHw7Ky0/PhSamhWjc1N789utu/Q++HQYZmD8NgIMOUaMVnbSI8MPNGAbUHShh50qHw4pBU09AsHC8i9jignNsnWIPNnxap3EVDFxqHFcj1FrKr6HtMrt9ADF0ng5lhAmi36FyDpWkaVo1x+HsLY5a3XU7cNch4GY8Vc6SARqUY86kadZr8ErWKGrI+U5e5nCN5zVDVDh2MW1Ms1zWLDWGqSKJInQKBRGEgZGpUPphUo/oaxKGTj9Q//rdS/pBlW6uBBwVKRQwriKCguM4BJ1yP/7YMRugAykhySnsGfBk6BkYPYMsJ11A73HNbifSG+NTJTW2DlUckpI/BV2mf8zcpTOhhGMKnA4aBpomPhUSgoJR404wAg2CYdaHRKYFGiZvR1NA2zIs4d0U6erF6HWYSWzDwC0ZAA5R+C5KpXN6SftkCBG+Tgw2fg6M0beOgookwx3p5CRkMvbE0lTY6QrO2CQwdcsAjLwsdDQTFyxFz651K6VDl1J6VOUxzkOBXse3reIr6NR1dJ5G9ZKNnfhql0UYzU2ZOMl9JgkiSIJYAkvEEmmKcSSbyYnLn3WrLoVp7Xt9Y1I+sfVgpvYKvVbh/8NW9UOG0P6ufz1h8XpUmY8/7G+hv/7YsSBgAwkkx8HsGPBcZBjGPSM+HklKApJQGirlAIGiVj4lZSJS0sGrp7+dxgcy0qBPCnkENNCEelVUb3RJCTE4t8SInFw5RR6kkTjTgMsIdnb9F9bsYplBIdn+iovois7aKqO3/6p1RUVARyOzlMq9UKGBgyHIdn92RUVEOz///qioqkdnYxURfqifqiHZ2MUwMGQdUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+2DEmwPMJPEQB7BnwZI2nEDzCPlVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=","1104785510":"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VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+2LEmwPKDUqWwQUXKAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//tgxIeDwAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//tgxIeDwAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVV//tgxIeDwAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVV//tixIcDwAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7YMSHg8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7YMSHg8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7YMSHg8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7YMSHg8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7YsSHA8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+2DEh4PAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+2DEh4PAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU="},"families":{"bf1":"3949560362","gz":"3949560362","rebel":"3949560362","suffuse":"3949560362","tacz":"1104785510"},"target":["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aB2hSh+D1lgF5ENj1c1CkP0AtCSHQpB0eCeojxlMnbpfvrbczaPqT4klYul0qH6h6uf7y1ctXGI5AqFwaDmTC2gHxidIbbiNSuOUyGhF5OsfprULFL5ekbrULbj6I+MSUPI1EIezA/URxe6zBfvmtt2j8TxiSh5IRCL5wvWNsNuRWvE86uOSsVimkXsMoS9x16tlpkVSEQSCQCWeI3ZsztL9G6uOUJIfolR6ZDiHQ0jSPBLJhuak4klZTP/zkMT8PrQVJAJ72HxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==","SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAyAAAAAAAAAAAAAAD/85DEADSr9rCjSUgBgDObe0gQMYoQBQEAQDDC4XAAAADBImKwTDba7c/BRBEjBAECRMVgmCYbJyRAghaMVo9ntQhc9IABgmT7DLXC4AAMOIwDgDA2bUAOAMAYJituCBAjRisVisnbSCgAwNk+qIECBic0aNuewQCsVo9/9KCsnbn//5zRo0aOdIBWKydvYQhCc5znOfgjRz25z2CNGjRo0aPSAEwTDZO3PqCgAYJm1BQKBQwuKBQxk5z1QjRt9RAghMgJEDEIQijFAoYyc5zmgQMZaNGj2/UM85zYAHB4enaGiDVnbc0lWhFaSciHGcHYDLL0LOAXAtS7i1D8OArBgAwihGT/85LEJUCkDvbzj8ABQ6ou6zuuWpY157lbmTvozMFRT1lkgWAh6JwzJ3fdaHZPVduHKGhpakKsOw+sohqXw4/LY5fDMUlXzkNyGFTvcIBb+Q1r0t5LWpUsC2ZdL5DHJqPW9zMMap+2nws0daIupyURh4m9wpZdGKavarVZ+ht2vv01JPUtnl+3bvffsTEx83I7mVu9hOd7nbr39Su13lBcuVJVas4c3a3V7dvVKuNaz9XOphvmNqvlMUlvO7lVr7yy7XzqWbusM7vcrGGGOeqfmP4brZUv/3l/Pnd3ceax13LneZb3l+OPL2lq9aPQVFUwVMicvcoOROJzE8bwJ1ZUP3DhYrUO//OQxBs8HBbMAcx4ANGUvKo6VCwExUEFSq5+oEGSQcKYJ6oDDTznhXIo7UEtRNstUOpCjPn5/JFkE2LJRGUuS6C1E9H7GYo7gcy0pi/R4Flp8mWpeVT6MX4xgvR+n85wmdQtqyW7bkplEooTa+Vr2KiVC2sji5Lh/Fu1K48jqsumE5XTNBasJ3VY07x3SK4wn0iebX0q+4bivfl7V8wzTPbPZWxlP1cP4G4Ta/Zn0sGal26W7A3usae6bZ1bSBGiXxuDPi82IjM5e1Ycm8vqPaatbx4s9tXxFjTbkzuFCnrlhtXEABlYVxasWE3v1E5q2IfiXSYYZPEqpSdMKcN49iUBqAhB//OQxCI7zBKx4HvS3C9GJ5XPTSO4AhZVWshGjFOkXzIVRaKdmlUTSpywsi4I0DSO15COVSQUm+hvYeEbHRJuwSEL6KMpNIpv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qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqg==","SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAyAAAAAAAAAAAAAAD/85DEADEr+qWNTEgBgAAIUbLFizmzszfYEMRyergJAkKCuAAAQmVMxLEtWwCYJk+qIEDE0CCFo250gFbyBAwujbUC4bJ9UFAoYXBAMEmTnPwXRt7AgFDC4IBhi0aOdIBWT7UPOfnNHOkAoYXCgoYz+GTQQTIxWTtz+fzmjRtzhBBC0YrnBG3tea+qAmK26QIIZ/UM9o0dI0c5+c9qc9qCBjFxQSMfwUYyHnPYIGLFCCH8IYuKCTJz2GTQMZOdKILQIIQggQMWgYueqECCKBAy0AJYlkUjVKSWQ1AKnsI7og6cAIgrg/EoCNEnT5dDDOMwTLF6sDoZkCTVHxyDoYXLl/QlcCb/85LEM0B8Furxj3gAx7qEDoXE/jIHsZ55HkJmf6JTzipT8RBfE6dZ3HccCibjkSbKYb1jnxDQ88YiNZXmxI2eJVleyCmg61ESx9mlD8YWhmFzWFawxS9EHTaPJU0squjKQ9WGBpwpHfOKrjw7QPEOnMr2O9iw4rdHnRDhmDGX29TMW3eLqyNZUP7vHdN0zeWPeLFppmeqmC6+oUd9Fk01Ppdw09TDhnw9UvFkrNSHDgXY5380KaDGmiz6gNLZDxJfEGrmzLcrJCzBhsMWiupBvalL6hUW9Qabrp9PdAO3IaQwLnBIbiPOEVmGFYnJys+aZCd4K4rKpDlIX3hT2X5xikaVw9tx//OQxCo/3BbRQczAAJg3aSM4UodF+4m/T2xexGYcYjADyv4oXUmYHpLExeqQplsacFrz/2YbYA4C+UnjqRcUole7MUShjMTeKlc2Xw9VZ7TTMdkTcIdh6XS1xVGKPG7NO1EYzQ1YVhNxaNSmjjdudZZciEimrc1ST8zFqSvGo5LZ76LO1T0dnCds0FFP32dZ/Ibf1ZbXtths/nL8bOVm7dy7na7fnrm7Gq8rwpdW/vbvPND8hw3rlvm6GhpLGOvwv0v1dVeYWty3PKvUaBar1rtSjnKmW8cq2F+5f3fz3Vz5e6rq7apYclV+U0EM2s9dlFNTVrUthh76nJKyGIsss0cdcKB4//OQxCI66/rMoMvZqaO85dh05PmOiRNniYdVuSZ7RJa/L9PoyWB6VuTgtDpnnhTQrTystjUciMvgi2ymw9b+xqHpQ2J/bKhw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VVVVVVVVVVVVVVVVVVVVVVVVVVUSBNOR2SyWLBYmWImrVQtERpWJCCIlprAKLkZwlFkSMEhISRrZIhOGoEhQCS5xI0ibVmgoSRIz6SnKpwCi/rTUTtFAFGZIkSKM7JHKeXRNCTtBQnCyOkSIBCWcjk5LAwCARJZyUw5HHIkrAIBAIT3RfKlHmkcayKPecprmDiWtX+TPLIs2ycS00AgEkSJEqp8rmkUfVVxJEFCcNGigFPBgFbbPZ0ZmTSJGnI80AkZkkSSNRrTQCSoksiEqOpVMQU1FMy4x//OQxMQvFBX9vkpMEDAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV","SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAyAAAAAAAAAAAAAAD/85DEADW8BigBQ3gBd3d3d3REREREd3AwMDA3j9/fFKUpS94b9+/ve9IafLeTs01HHxDY0+h5pnWo2fD9/v3fq9PoedCgVjx48VisVivV7O/v6Sp80DoZMv37+7948eRMsavjwEPQ9Rq9/H3AVhpnWo1er1ez2ThOyFlzUceRgZIl73ve977+HisVjymX6sVkTL9Xq9Xx6UpSmvd+8ePHlNf0fx9+lICcNAXMXMesnZczrUavfsjzV36vV79+rHkTWb3vv//0pR4/j7xrN4+/iA8ePKf0o8YE4higZKvFYyPIhmBwmQqZy7epZDWxxBEQiEMilk4PsyXilymiYoLC3QDIIUb/85LEIUAcFocfk3gABkHRFEeAaC/q0X51soJoi6jQQt9/IdN8KQXNaOQCGLCfkbqhBRqTEHRy7qnA6TKjMsxoFwhwEOZ0IJY3qPKpk0nWxFEEgVevJmSDJM1Mj54nTldxk4nUaaLG3NxUwSpVScVzIvMi0/f7wrnqrftDOxm+qoiP3R89VqnakU+QpqUTNiBGgw5XUD0cPBjuarYoTBCtd84U7pseNkNXubhJLNlmcYfiyQ1QkFmiHw2uWt7536aiR3jVNlnc5Y1fEfz5kyr3j1KRYbVnHzt/uFHeao5akY1e8YY0CHGg1TkBv3WWaCNCPFRut0qJRDmmSHmszLPC0xiPxJV3//OQxBk9fBbm/ZnAAh/ASOZYcFsvYA2hihAC1htM7a6J22YxiTY9Dlm3DkQlg9RHoiRT13nn4pdpqdGmw7CLONPejdint09v4YWAqradinl+pZT4Vov/OdzttgceKSCy9yrpZYlFLL7NSksXPrUliWfj2vbjGdXCWSyL//d27GP28N7/Cpz89b7j3uqWSSC/N5W8cpBYt0kd/Pv/rn4Yfz6fvMu6ws53r+938tXtX7de5evXXHjG6S/AE7Gae3n3vf/WOeGOe+4a53m/7zn8/P8Of+H97/c/wt5/3mFe1OZ1K+dDat09JzKy0A1BXSubXBhTUJE7jthcjSDmNFr2iAkSHKk5//OQxBs7ZBLFQc9gAEhp1OysRkK45Lz0rNLTxeDUdZKxy/j51F6ZeNSNahnhu48WUycT0xOKw85CTqHKb2IyQO4nCeTsVFKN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XlzyUmnq1a7Zq63LbXmlz1nrLjoSj1kkiKYrUISicSRFJtHmTFaYmRk/WUogg1Jq7zkSRJEkxJtOZW5CewH11UxBTUUzLjH/85DE9TtUFdFAS9iUMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTr7Ezl3WjejmTVnyDJj5THL7DEnP1MUZCAwjUNzGmRdMfNGAyPEkTHjTYMRBREwXFKDHLT9MzBC40YSwTRNFiM3Axsx5TjDCOOFMJY1IxNTETFSL6MG838xuURjOXWmM1pjEy02ajHGaFMCtnoxh2TTKSYMMyVb1UxBTUUzLjH/85DEfx3gjAAA73wAMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU="],"particles":{"damage":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAABGdBTUEAALGPC/xhBQAAAEBJREFUGNNjYACCBAWF/yCMzmaACVy4cOG/g4MDWAJEw9hwBTBBZAxXECwtjVUBSBxuDboiFEl0RVglkRUxkAoA6pU6bjl6zpsAAAAASUVORK5CYII=","generic_3":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAABGdBTUEAALGPC/xhBQAAABtJREFUGNNjYKAJ+A8EpEmgK0JWyESWCSQ5GACbwBfrzEVd1QAAAABJRU5ErkJggg=="}}};
function training(host,canvas,res,scene,cam,player,pivot,item,pack,indoors,invalidate){
 const $=q=>host.querySelector(q),floor=group(scene),ray=new T.Raycaster(),cursor=new T.Vector2();
 const roomColor=scene.background,fog=scene.fog,mats=new Set();
 const terrain={street:['户外 · 街道','polished_andesite',0xb4b8bf],suburb:['T1 · 低层郊区','stone_bricks',0xc6c3ae],t2:['T2 · 摩天城区','polished_andesite',0x929dad],hotel:['T3 · 商业酒店','deepslate_tiles',0xd5af8d],wasteland:['T4 · 荒地','sandstone_top',0xc29474],wild:['野外','grass_block_top',0x729c50]};
 const high=fieldKit[item.id],dry=item.id==='jetpack_andesite',nether=item.id==='jetpack_netherite';
 const amount=+item.armorStats?.armor||0,fmt=v=>String(+v.toFixed(2));
 const damageMaterial=hitMaterial(res,'damage',0xffffff),origin=vec(),toward=vec(),right=vec();
 const hearts=Array.from({length:8},()=>{const o=new T.Sprite(damageMaterial);o.visible=false;scene.add(o);return o});
 let pulseTime=1,heartCount=0,immuneUntil=0;
 let active,locked=false,press=null,hp=20,hurt=1,lastDamage=0,zone='';
 const hdr=$('.aw-hd span');
 hdr.innerHTML='<select aria-label="更衣室背景"><option value="">室内 · 更衣室</option>'+Object.entries(terrain).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')+'</select>';
 const sel=hdr.querySelector('select');
 $('.aw-stage').insertAdjacentHTML('beforeend','<div class="at-vitals"><span class="at-heart">♥</span> <b></b> / 20<i><u></u></i></div><div class="at-hit" aria-hidden="true"></div>');
 const vit=$('.at-vitals b'),meter=$('.at-vitals u'),hit=$('.at-hit');
 $('.aw-bar').insertAdjacentHTML('beforebegin','<div class="at-tools"><div class="at-line"><label>基础伤害 <input type="number" step="any" inputmode="decimal" min="0" value="10" aria-label="点击基础伤害"></label><output aria-live="polite"></output><button type="button" class="at-heal">回满</button></div>'+
  '<details><summary>轻点角色试伤 · 拖动旋转 · 双指缩放</summary><div>以普通物理伤害测试，不含附魔和状态效果。实际伤害 = 基础伤害 × A ÷（A + 护甲），A 取 10 和基础伤害一半中的较大值。受击后半秒内只结算更高伤害的差值。'+
  (pack?'<br>把背包放在副手，用丢弃键丢出煤'+(dry?'。':'和水桶。')+'每块煤补 8 点燃料'+(dry?'。':'，一桶水补 100 点。')+'穿回胸甲位，按住飞行键升空。向下探测 '+high+' 格，超出范围会失去上升推力，惯性仍会带你上升。':'')+'</div></details></div>');
 const input=$('.at-line input'),result=$('.at-line output');
 const before=()=>Number.isFinite(input.valueAsNumber)?Math.max(0,input.valueAsNumber):10;
 function health(){
  vit.textContent=fmt(hp);meter.style.width=hp*5+'%';
  host.dataset.health=String(hp)
 }
 const armorLoss=d=>armorDamage(d,amount);
 function estimate(){
  const d=before(),net=armorLoss(d);
  result.textContent='实伤 '+fmt(net)+' · 减免 '+fmt(d-net)
 }
 input.oninput=estimate;input.onchange=()=>{input.value=before();estimate()};
 function recover(){hp=20;hurt=1;lastDamage=0;immuneUntil=0;pulseTime=1;heartCount=0;health();hit.hidden=true;estimate();invalidate()}
 $('.at-heal').onclick=recover;health();estimate();
 const geometry=res.hold(new T.BoxGeometry()),deck=res.hold(new T.MeshStandardMaterial({roughness:1})),mat=res.hold(new T.MeshStandardMaterial({color:0xdbc080}));
 const base=draw(floor,geometry,deck);base.position.y=-2.34;base.scale.set(23,1.08,15);
 const shade=res.hold(new T.MeshBasicMaterial({color:0x122033,transparent:true,opacity:.52,depthWrite:false}));
 const shadow=draw(floor,res.hold(new T.CircleGeometry(.67,24)),shade);
 shadow.rotation.x=-PI/2;shadow.position.y=-1.79;shadow.scale.y=.6;
 const strip=group(floor);
 for(const side of [-1,1])for(let j=0;j<6;j++){
  const tile=draw(strip,geometry,mat);tile.scale.set(.08,.025,1.13);tile.position.set(side*2.21,-1.797,j*2.5-6.4)
 }
 floor.visible=false;
 const maps={},templates={};
 function tileFor(key){
  if(maps[key])return;
  const img=new Image(),tex=maps[key]=res.hold(new T.Texture(img));
  tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestMipmapLinearFilter;tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(12,8);
  img.onload=()=>{if(!locked){tex.needsUpdate=true;invalidate()}};
  img.src='data:image/png;base64,'+fieldKit.tiles[key]
 }
 function ambient(key){
  zone=sel.value=key;host.dataset.outdoor=key;floor.visible=!!key;
  for(const [o,flag]of indoors)o.visible=!key&&flag;
  scene.background=roomColor;scene.fog=key?null:fog;
  if(key){
   const [,material,tint]=terrain[key];
   tileFor(material);deck.map=maps[material];deck.color.setHex(tint);deck.needsUpdate=true;
   strip.visible=key!=='wild'&&key!=='wasteland';
   const url='./images/covers/'+key+'.webp';
   // Display local screenshots behind the transparent scene. No WebGL file-origin readback.
   scene.background=null;
   canvas.style.backgroundImage='linear-gradient(#12202938,#0b152658),url("'+(window.wzResolve?.(url)||url)+'")';
   canvas.style.backgroundSize='cover,cover';
  }else canvas.style.backgroundImage='';
  invalidate()
 }
 sel.onchange=()=>ambient(sel.value);
 function sound(k,rate=1,vol=.55){
  if(!audible||locked)return;
  const url='data:audio/mpeg;base64,'+(k==='hurt'?fieldKit.hit[0]:fieldKit[k]);
  const sample=k==='hurt'?(host.hurtSound??=new Audio()):(host.trainingSound??=new Audio());
  if(sample.src!==url)sample.src=url;sample.currentTime=0;sample.preservesPitch=false;sample.playbackRate=rate;sample.volume=vol;sample.play().catch(()=>{})
 }
 function start(e){
  press=e.button===0&&e.isPrimary?{x:e.clientX,y:e.clientY,id:e.pointerId,stamp:e.timeStamp}:null
 }
 function move(e){
  if(press&&(press.id!==e.pointerId||Math.hypot(press.x-e.clientX,press.y-e.clientY)>(e.pointerType==='mouse'?4:8)))press=null
 }
 function end(e){
  move(e);const mark=press;press=null;
  if(!mark||e.type!=='pointerup'||e.button!==0||e.timeStamp-mark.stamp>300||!active||hp<=0)return;
  const box=canvas.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
  cursor.set(2*x/box.width-1,1-2*y/box.height);ray.setFromCamera(cursor,cam);
  const point=ray.intersectObject(active.host,true).find(i=>i.object.visible)?.point;
  if(!point)return;
  // Use the elapsed time between input events for the ten-tick immunity
  // window. The animation clock is clamped when rendering at low FPS.
  const fresh=e.timeStamp>=immuneUntil;
  const raw=before(),delta=raw-(fresh?0:lastDamage);
  if(delta<=0)return;
  const net=armorLoss(delta);hp=Math.max(0,hp-net);
  if(fresh){immuneUntil=e.timeStamp+500;hurt=0;sound('hurt',1,.82)}
  lastDamage=raw;health();
  origin.copy(point);pulseTime=0;heartCount=net>2?Math.min(hearts.length,Math.floor(net/2)):0;
  result.textContent='实伤 '+fmt(net)+' · 减免 '+fmt(delta-net);
  hit.hidden=false;hit.style.left=clamp(x+25,44,box.width-46)+'px';hit.style.top=Math.max(76,y-9)+'px';hit.textContent='−'+fmt(net);
  hit.getAnimations().forEach(a=>a.cancel());
  hit.animate([{transform:'translate(-50%,0) scale(.7)',opacity:1},{transform:'translate(-50%,-18px) scale(1.16)',opacity:1,offset:.22},{transform:'translate(-50%,-52px)',opacity:0}],{duration:865,fill:'forwards'});

  invalidate(true)
 }
 async function prepare(){
  if(!pack)return;
  const ids=dry?[1,2]:nether?[3,5,6]:[0,1];
  await Promise.all([
   ...ids.map(async i=>{
    const [src,geo]=fieldKit.rotors[i],texture=await res.texture(src);
    const g=templates[i]=group();
    blocks(g,res,{blade:baseMaterial(res,texture)},geo)
   })
  ])
 }
 function bind(model){
  active=model;mats.clear();
  if(pack){
   const core=model.joints.find(j=>!j.userData.skin&&j.name==='body');
   if(core){
    // Same 16px coordinate basis and translations as the three Create SA armor renderers.
    const mount=group(core);mount.position.set(-8,10,16);mount.scale.set(1,-1,-1);
    function bladeAt(i,x,y,z,rate,axis='y',rx=0,rz=0,off=0){
     const a=group(mount);a.position.set(x,y,z);a.rotation.set(rx,0,rz);
     const hub=group(a);hub.position.set(8,8,8);
     if(off){hub.rotation.y=PI;hub.translateX(off)}
     const turn=group(hub),obj=templates[i].clone();
     turn.add(obj);obj.position.set(-8,-8,-8)
    }
    for(const q of [-1,1]){
     if(dry){
      for(const z of [-3.5,2.5])bladeAt(2,q*2.25,0,z,30*q);
      bladeAt(1,q>0?5.25:-8.25,12.5,-.5,15,'y',0,-PI/2)
     }else if(nether)bladeAt(6,0,-1.5,16.66,20*q,'z',-PI/2,0,q*5.05);
     else bladeAt(0,q*4.25,2,1.75,20*q)
    }
    if(nether)bladeAt(5,0,-1.5,13,0,'y',-PI/2);
    if(!dry)bladeAt(nether?3:1,0,-1.5,15,15,'y',-PI/2)
   }
  }
  active.host.traverse(o=>{if(o.material?.emissive)mats.add(o.material)})
 }
 function advance(dt){pulseTime+=dt;hurt+=dt;if(!hp&&hurt>1.35)recover()}
 function pose(){
  const t=pulseTime/.48;
  if(t<1){
   toward.copy(cam.position).sub(origin).normalize();
   right.set(1,0,0).applyQuaternion(cam.quaternion)
  }
  for(let i=0;i<hearts.length;i++){
   const o=hearts[i];o.visible=t<1&&i<heartCount;
   if(!o.visible)continue;
   o.position.copy(origin).addScaledVector(toward,.18+t*.13).addScaledVector(right,Math.sin(i*2.4)*(.11+.59*t));
   o.position.y+=.12+t*(.64+i%3*.19)-.23*t*t;
   o.scale.setScalar(.115*(1-t*t))
  }
  const hitPower=hurt<.49?sin(PI*hurt/.49):0;
  for(const m of mats){
   m.emissive.setRGB(hurt<.48?.53:0,0,0);m.color.setRGB(1,hurt<.48?.34:1,hurt<.48?.34:1)
  }
  player.position.y=.13*hitPower;
  player.position.z=-.31*hitPower;
  pivot.rotation.z+=hp?-.086*hitPower:-1.44*ease(hurt/.48);
  if(!hp)player.position.y-=1.03*ease(hurt/.48);
  if(zone){
   floor.position.y=player.position.y-.13*hitPower;shade.opacity=.5;

   const angle=Math.round(50+29*sin(pivot.rotation.y));
   canvas.style.backgroundPosition='center,'+angle+'% 97%';
   canvas.style.backgroundSize=cam.aspect>1.4?'cover,115% auto':'cover,auto 137%';
  }
 }
 return {prepare,bind,start,move,end,advance,pose,clear:recover,dispose(){locked=true;host.hurtSound?.pause()}}
}

function shootPose(b,channels,at,weight){
 const [rot,pos,scale]=channels,curve=window.LabStrike.curve;
 const v=new T.Vector3();
 if(rot.length){
  const q=new T.Quaternion();
  if(typeof rot[0][4]==='number'){
   let i=0;while(i+1<rot.length&&at>=rot[i+1][0])i++;
   const a=rot[i],c=rot[i+1];q.fromArray(a,1);
   if(c)q.slerp(new T.Quaternion().fromArray(c,1),clamp((at-a[0])/(c[0]-a[0])))
  }else{
   curve(rot,at,v,0);q.setFromEuler(new T.Euler(v.x,v.y,v.z,'ZYX'))
  }
  b.quaternion.identity().slerp(q,weight)
 }
 if(pos.length){
  curve(pos,at,v,0);
  // Projectiles leave the model and respawn in the barrel on the next idle frame.
  if(/^(rocket|ammo)$/.test(b.name)&&scale.length&&pos.at(-1)[3]<-90){
   b.visible=weight===0||v.length()<28;
   if(!b.visible||!weight)v.setScalar(0)
  }
  b.position.copy(v).multiplyScalar(weight)
 }
 if(scale.length){curve(scale,at,v,1);b.scale.setScalar(1).lerp(v,weight)}
}
function strike(profile,frac){
 const t=clamp(frac),rise=ease(t/.26),fall=ease((t-.25)/.39),weight=1-ease((t-.64)/.36);
 const impact=sin(PI*clamp((t-.23)/.51));
 if(!profile)return [0,-impact*.75,(.52*rise-1.35*fall)*weight,impact];
 const ts=mix(profile.start,profile.stop,clamp((t-.22)/.7));
 function axis(key){
  const list=profile.keys[key];if(!list?.length)return 0;
  let i=0;while(i+1<list.length&&ts>=list[i+1][0])i++;
  const a=list[i],b=list[i+1];
  return (b?mix(a[1],b[1],ease((ts-a[0])/(b[0]-a[0]))):a[1])*rise*weight
 }
 const pitch=axis('rightArm.pitch')+.35*axis('rightItem.pitch');
 const yaw=axis('rightArm.yaw')+.4*axis('body.yaw');
 const roll=axis('rightArm.roll')+.4*axis('rightItem.roll');
 const isThrust=profile.hit==='FORWARD_BOX';
 return [clamp(pitch*.32,-.82,.82),clamp(-yaw*.92,-1.16,1.16),clamp(roll*.4+pitch*.4+yaw*.64,-1.5,1.5),impact*(isThrust?1.3:1)]
}
function stage(host,canvas,type,item){
 const res=resources(),scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.08,48);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power',alpha:type==="armor"});
 const gun=type==='guns',armor=type==='armor',melee=type==='melee',pack=armor&&item.id.startsWith('jetpack_');
 const player=group(scene),pivot=group(player),live=new T.PointLight(0xffbc6a,0,5);scene.add(live);
 cam.position.set(0,.26,8);cam.lookAt(0,0,0);
 const trail=melee?motionRibbon(res,scene):null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let paused=reduced,ready=false,dead=false,visible=true,dirty=true,frame=0,last=0,time=0,age=Infinity,duration=1;
 let active,maps,d,r,room,flash,variant=0,rotation,tilt,zoom,auto,bodyRes;
 let trainingView;
 let drag=null,dist,baseZoom,points=new Map();
 function reset(){
  rotation=gun?(item.id==="rebel:bq01"?-.38:item.id==="bf1:handgun"?-1.03:-1.31):pack?PI-.48:armor?-.36:-.42;
  tilt=gun?.12:armor?.015:-.085;zoom=1;auto=1;age=Infinity;dirty=true;wake()
 }
 function fit(){
  const {x,y,z}=active.dims;
  const maxH=armor?3.44:gun?2.9:3.02;
  let scale=armor?Math.min(maxH/y,cam.aspect*3.78/Math.max(x,z)):gun?Math.min(3.92*cam.aspect/(z+.25*x),maxH/(y+.169*z),6.55/Math.max(z,x)):Math.min(maxH/y,3.54*cam.aspect/Math.max(x,z),3.33/Math.max(x,z));
  if(gun&&x>z)scale=Math.min(scale,cam.aspect*3.36/x);
  pivot.scale.setScalar(scale);
  pivot.position.y=armor?-1.793+y*scale*.5:.06
 }
 function resize(){
  if(dead)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  renderer.setPixelRatio(Math.min(devicePixelRatio,w<650?2:1.55,Math.sqrt(1540000/(w*h))));
  renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(active)fit();
  dirty=true;wake()
 }
 function wake(){if(!frame&&ready&&visible&&!document.hidden&&!dead)frame=requestAnimationFrame(tick)}
 function stop(){cancelAnimationFrame(frame);frame=0;last=0}
 function setPause(flag){paused=flag;dirty=true;host.paused(flag);wake()}
 function render(){
  const {joints,muzzle}=active,t=time;
  const f=clamp(age/duration),a=f<1,drift=sin(t*.61)*.135*auto;
  const kick=gun&&a?sin(PI*clamp(f/.48)):0;
  let yaw=rotation+drift,pitch=tilt,roll=gun?(item.id==="rebel:bq01"?-.04:-.177):0;
  let near=0,dx=0,dy=armor?0:sin(t*1.49)*.045;
  live.intensity=0;
  if(gun){
   const w=1-ease((f-.78)/.22);
   for(const bone of joints)if(d.motion[bone.name])shootPose(bone,d.motion[bone.name],f*(d.length||.4),w);
   const launch=item.id==='bf1:lunge_mine'||item.id==='bf1:syringe';
   pitch+=kick*(launch?-.1:-.075);dx=kick*(launch?-.36:.115);
   dy+=kick*.052;near=sin(PI*f)*.51;
   if(item.id==='rebel:bq01')yaw+=sin(PI*f)*.84
  }else if(armor){
   const turn=ease(f/.95),step=sin(PI*f);
   yaw+=2*PI*turn;near=.9*step;
   const swing=sin(f*4*PI)*.37*step;
   for(const b of joints){
    const sign=b.name[0]==='l'?1:-1,arm=b.name.endsWith('arm'),leg=b.name.endsWith('leg');
    b.position.set(0,0,0);
    b.rotation.set(arm?sign*swing:leg?-sign*swing:0,b.name==='head'?.125*sin(t*1.28):0,arm?-sign*(.1+.018*sin(t*2.1)+.18*step):0,'ZYX');
    if(!b.userData.skin&&a){
     const open=sin(PI*clamp(f/.42));
     if(arm)b.position.x=sign*3.5*open;
     else if(leg)b.position.x=sign*.62*open;
     else if(b.name==='head')b.position.y=-2.3*open;
     else b.position.z=-1.85*open
    }
   }
  }else if(a){
   if(d.guard){const v=sin(PI*f);yaw+=v*.48;pitch+=v*.14;near=1.05*v;dy+=v*.12}
   else{
    const [x,y,z,impact]=strike(d.swing,f);
    pitch+=x;yaw+=y;roll+=z;dx=.31*impact;dy+=.13*sin(2*PI*f);near=.81*impact;
   }
   live.position.set(0,1.1,1.6);live.intensity=2.1*sin(PI*f)
  }
  player.position.set(dx,dy,0);
  pivot.rotation.set(pitch,yaw,roll,'ZXY');
  if(armor)player.position.y=0;
  cam.zoom=zoom*(1+near*.156);cam.updateProjectionMatrix();
  if(flash){
   const hot=a&&f<.26;
   flash.visible=hot;
   if(hot){
    if(muzzle)muzzle.getWorldPosition(flash.position);
    else flash.position.set(0,0,active.dims.z*.5).applyMatrix4(pivot.matrixWorld);
    flash.scale.setScalar((.83+.24*sin(41*f))*(1-ease(f/.26)));
    flash.material.rotation=age*16;
    live.position.copy(flash.position);live.intensity=10*(1-ease(f/.27))
   }
  }
  if(trail&&!d.guard)trail(pivot,active.host,f,age);
  room(t,kick);
  trainingView?.pose();
  renderer.render(scene,cam)
 }
 function tick(now){
  frame=0;if(dead||!visible||document.hidden||!ready)return;
  const dt=last?Math.min((now-last)*.001,.085):0;last=now;
  if(!paused){
   if(!drag)time+=dt;
   age+=dt;trainingView?.advance(dt)
  }
  if(dirty||!paused){render();dirty=false}
  if(!paused)wake()
 }
 function change(v){
  if(!d?.variants||!maps)return;
  const next=d.variants.findIndex(([name])=>name===v);
  if(next<0||next===variant)return;
  variant=next;assemble();dirty=true;wake()
 }
 function assemble(){
  if(active){pivot.remove(active.host);bodyRes.release()}
  bodyRes=resources();
  active=model(bodyRes,type,d,maps,variant,r);pivot.add(active.host);trainingView?.bind(active);fit();host.dataset.variant=d.variants?.[variant]?.[0]||''
 }
 async function load(){
  const data=await acquire(type+'/'+item.id);if(dead)return;
  d=data.d;r=data.r;
  const opts=armor?Object.assign({steve:r.steve},d.textures):d.textures;
  const [images,walls,fx]=await Promise.all([res.textures(opts),res.textures(r.textures),data.f?.[d.flash]&&res.texture(data.f[d.flash])]);
  if(dead){res.release();return}
  maps=images;
  if(fx&&!['bf1:lunge_mine','bf1:syringe','rebel:bq01'].includes(item.id)){
   flash=new T.Sprite(res.hold(new T.SpriteMaterial({map:fx,transparent:true,blending:T.AdditiveBlending,depthWrite:false})));scene.add(flash)
  }
  const offset=scene.children.length;
  room=workshop(scene,res,type,walls,r.target);
  if(armor){
   const interior=scene.children.slice(offset).filter(o=>!o.isLight).map(o=>[o,o.visible]);
   trainingView=training(host,canvas,res,scene,cam,player,pivot,item,pack,interior,play=>{
    if(dead)return;
    if(play&&paused)setPause(false);dirty=true;wake()
   });
   await trainingView.prepare();if(dead){res.release();return}
  }
  if(armor)variant=Math.max(0,d.variants.findIndex(([name])=>name===host.design()));
  duration=armor?2.72:gun?clamp((d.length||.52)*1.35,.62,1.655):d.guard?1.08:clamp(1.5/(+item.speedValue||1.4),.78,1.45);
  reset();resize();assemble();ready=true;render();host.loaded(d,variant,paused);
  wake()
 }
 const ro=new ResizeObserver(resize);ro.observe(canvas);
 const io=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible){dirty=true;wake()}else{stop();host.silence()}
 });io.observe(canvas);
 const visibility=()=>{if(document.hidden){stop();host.silence()}else{dirty=true;wake()}};
 document.addEventListener('visibilitychange',visibility);
 const distance=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 canvas.onpointerdown=e=>{
  trainingView?.start(e);
  canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(points.size===2){baseZoom=zoom;dist=Math.max(1,distance())}
  drag={x:e.clientX,y:e.clientY};auto=0
 };
 canvas.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  trainingView?.move(e);
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(points.size>1)zoom=clamp(baseZoom*distance()/dist,.62,2.45);
  else if(drag){
   rotation+=(e.clientX-drag.x)*.012;
   tilt=clamp(tilt+(e.clientY-drag.y)*.008,-1.15,1.15)
  }
  drag={x:e.clientX,y:e.clientY};dirty=true;wake()
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(points.has(e.pointerId))trainingView?.end(e);points.delete(e.pointerId);drag=points.size?[...points.values()][0]:null};
 return {load,change,command(k){
  if(!ready)return;
  if(k==='action'){setPause(false);age=0;last=0;host.play()}
  if(k==='pause'){setPause(!paused);if(paused)host.silence()}
  if(k==='home'){host.silence();reset();trainingView?.clear()}
  if(k==='larger'||k==='smaller')zoom=clamp(zoom*(k==='larger'?1.23:1/1.23),.62,2.45);
  if(k==='left'||k==='right'){auto=0;rotation+=(k==='left'?-1:1)*.32}
  dirty=true;wake()
 },dispose(){
  dead=true;trainingView?.dispose();stop();ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',visibility);
  res.release();bodyRes?.release();renderer.dispose();renderer.forceContextLoss()
 }}
}


// Put the leader on a rendered surface near the TaCZ socket, without changing
// the functional bone (the reticle, flash and animation still use that bone).
function surfacePins(art,sockets,attached,omitted,selected){
 art.updateWorldMatrix(true,true);
 const body=[],skins=new Map(),tri=new T.Triangle(),pt=vec(),q=vec();
 function visit(o,dest){
  if(!o.visible||/^division(_2)?$/.test(o.name))return;
  if(attached.has(o)){
   dest=[];skins.set(attached.get(o),dest)
  }
  if(o.isMesh){
   const geometry=o.geometry;
   if(!geometry.boundingBox)geometry.computeBoundingBox();
   dest.push({o,geometry,inv:o.matrixWorld.clone().invert(),bounds:geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)})
  }
  for(const c of o.children)visit(c,dest)
 }
 visit(art,body);
 function nearest(entries,goal){
  let best=Infinity,node,hit=vec();
  for(const {o,geometry,inv,bounds} of entries){
   if(bounds.distanceToPoint(goal)**2>best)continue;
   const pos=geometry.attributes.position,idx=geometry.index?.array;
   pt.copy(goal).applyMatrix4(inv);
   const scale=o.matrixWorld.getMaxScaleOnAxis()**2;
   for(let a=0,n=idx?idx.length:pos.count;a<n;a+=3){
    tri.a.fromBufferAttribute(pos,idx?idx[a]:a);
    tri.b.fromBufferAttribute(pos,idx?idx[a+1]:a+1);
    tri.c.fromBufferAttribute(pos,idx?idx[a+2]:a+2);
    tri.closestPointToPoint(pt,q);
    const d=q.distanceToSquared(pt)*scale;
    if(d<best){best=d;hit.copy(q);node=o}
    if(best<1e-10)break
   }
  }
  return node?{node,hit,world:hit.clone().applyMatrix4(node.matrixWorld)}:null
 }
 const result={};
 for(const [slot,stem] of Object.entries(sockets)){
  if(omitted.has(slot))continue;
  const start=stem.getWorldPosition(vec()),skin=skins.get(slot);
  // Offset devices (in particular DBAL and the side-mounted telescopes) have a
  // footprint several pixels away from their optical axis. Use the contact side.
  let near=nearest(skin||body,start);
  if(skin&&near&&selected[slot]!=='bf1:raider_club'){
   const seat=nearest(body,near.world);
   if(seat)near=nearest(skin,seat.world)||near
  }
  if(near){
   const p=group(near.node);p.position.copy(near.hit);p.updateWorldMatrix(true,false);result[slot]=p
  }else result[slot]=stem
 }
 return result
}


const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const vecY=vec(0,1,0),deg=PI/180,quat=()=>new T.Quaternion(),flip=quat().setFromAxisAngle(vec(1),PI);
const cleanName=n=>n.toLowerCase().replace(/_/g,'');
function toLocal(space,o,pt=vec()){
 o.updateWorldMatrix(true,false);
 return space.worldToLocal(o.localToWorld(pt))
}
function actor(parent,res,room,steve){
 const body=group(parent);body.rotation.x=PI;body.position.y=24;
 const bones=Object.fromEntries(rig(body,res,baseMaterial(res,steve),room.skin,()=>true).map(b=>[b.name,b]));
 const right=bones.rarm,left=bones.larm;
 function point(arm,end,start,width=1){
  const delta=end.clone().sub(start);
  // A first-person shoulder is outside the view. Move its pivot to keep the
  // palm on the grip while preserving Steve's 4 x 12 x 4 skin dimensions.
  if(width!==1&&delta.lengthSq()>1e-7)start=end.clone().addScaledVector(delta.normalize(),-9.18);
  arm.userData.wrist=end.clone();
  arm.userData.shoulder=start.clone();
  const local=toLocal(arm.parent,parent,end.clone()),a=toLocal(arm.parent,parent,start.clone());
  arm.position.copy(a);
  const v=local.sub(a);
  arm.quaternion.setFromUnitVectors(vecY,v.normalize());arm.scale.setScalar(1);
  arm.position.add(vec(arm===right?1:-1,0,0).applyQuaternion(arm.quaternion))
 }
 function hand(arm){return toLocal(parent,arm,vec(arm===right?-1:1,9.61,0))}
 function show(first){
  for(const [k,b]of Object.entries(bones))b.visible=!first||k.endsWith('arm')
 }
 // Body and head have separate bind groups in the exported player rig.
 // Hinge the chest at the belt, then place the neck and shoulders in that frame.
 const hip=vec(0,12,0);
 function seated(){
  const chest=bones.body,head=bones.head,r=chest.rotation,h=head.rotation;
  r.set(clamp(r.x,-.14,.085),clamp(r.y,-.46,.46),clamp(r.z,-.071,.071),r.order);
  chest.position.copy(hip).sub(hip.clone().applyQuaternion(chest.quaternion));
  h.set(clamp(h.x,-.23,.235),clamp(h.y,-.67,.67),clamp(h.z,-.105,.105),h.order);
  head.position.copy(chest.position);
  head.position.z+=.28;
  head.position.y-=Math.min(.63,.07+2.26*Math.hypot(h.x-r.x,h.z-r.z));
  for(const leg of [bones.lleg,bones.rleg]){
   const l=leg.rotation;
   l.set(clamp(l.x,-.45,.45),clamp(l.y,-.37,.37),clamp(l.z,-.19,.19),l.order)
  }
 }
 function shoulder(side){
  const s=vec(side*6.05,2.22,-.24).applyQuaternion(bones.body.quaternion).add(bones.body.position);
  return vec(s.x,24-s.y,-s.z)
 }
 function stance(t){
  body.quaternion.copy(flip);body.position.set(0,24,0);
  bones.lleg.position.set(0,0,0);bones.rleg.position.set(0,0,0);
  bones.body.position.set(0,0,0);bones.head.position.set(0,0,0);
  bones.lleg.position.x=.16;bones.rleg.position.x=-.16;
  bones.lleg.rotation.set(.13,.14,-.055);bones.rleg.rotation.set(-.12,-.16,.042);
  bones.body.rotation.set(0,0,0);
  bones.head.rotation.set(.035+.016*sin(t*1.68),0,0)
 }
 return {elbows:rigidPlayerArms(bones,right,left),seated,shoulder,bones,body,point,hand,show,stance,right,left}
}
function loadout(host,key,d){
 let user={};
 try{user=host.dataset.build?JSON.parse(host.dataset.build):JSON.parse(localStorage.getItem('wz_gunsmith_builds')||'{}')[key]||{}}catch{}
 const selected={...d.defaults};
 for(const [slot,id]of Object.entries(window.WZ_GUNSMITH_UI.cleanBuild(key,user))){
  if(INDEX['part/'+id])selected[slot]=id
 }
 return selected
}
async function upgrades(host,item,d,res){
 const selected=loadout(host,item.id,d);
 const parts=await Promise.all(Object.entries(selected).map(async([slot,id])=>{
  const data=await decode(INDEX['part/'+id]);
  if(data.tex)data.map=await res.texture(data.tex);
  return {...data,id,slot}
 }));
 return {parts,selected,bench:host.dataset.build!=null}
}
function gunModel(parent,res,d,maps,config,item){
 const anchor=group(parent),raw=group(anchor),art=group(raw),{parts,selected}=config;
 const [x,y,z]=d.grip;
 raw.rotation.x=PI;raw.scale.setScalar(d.third||.6);art.position.set(x,y-24,-z);
 const find=s=>parts.find(p=>p.slot===s),mag=find('extended_mag');
 const lvl=mag?.level||0,adapters=new Set(parts.map(a=>a.adapter).filter(Boolean));
 const [w,h,ns]=d.shape,all=new Set(ns.map(n=>n[3]));
 // TaCZ BedrockGunModel hides <slot>_default for any nonempty slot. The
 // attachment_adapter renderer only makes exact, named children visible.
 const tactical=!!(selected.laser||selected.grip);
 const stockPart=find('stock'),stockSwap=!!stockPart;
 const targetMag=all.has('mag_extended_'+lvl)?'mag_extended_'+lvl:'mag_standard';
 const skipped=new Set(),animated=new Set(Object.values(d.clips).flatMap(c=>Object.keys(c[1])));
 const mask=ns.map(([p,pose,cubes,k],i)=>{
  const par=ns[p]?.[3];
  if(skipped.has(p)||(par==='attachment_adapter'&&!adapters.has(k))||
   (/^mag_(standard|extended_\d+)$/i.test(k)&&k!==targetMag)||
   ((k==='stock_default'||(k==='stock'&&item.id==='gz:classic_rpk74'))&&stockSwap)||(k==='muzzle_default'&&selected.muzzle&&!find('muzzle').show_muzzle)||
   (k==='grip_default'&&selected.grip)||(k==='laser_default'&&selected.laser)||(k==='handguard_tactical'&&!tactical)||(k==='handguard_default'&&(tactical||adapters.has('oem_handguard_a2')))||
   (k==='mount'&&(!selected.scope||find('scope').show_mount===false))||
   (k==='sight'&&selected.scope)||(k==='sight_folded'&&!selected.scope)||
   (k==='stock_folded'&&!adapters.has(k))||(/^(left|right)_?hand$/i.test(k)&&cubes.length<=1)){
   if(!/^(left|right)_?hand$/i.test(k))skipped.add(i);
   return [p,pose,[],k]
  }
  return [p,pose,cubes,k]
 });
 const hasPack=/^bf1:(m2_2|wex)$/.test(item.id);
 const extraMagazine=/^(?:left_mag|right_mag|magzine|mag_a|mags|cylinder|cylinder_crane|cranecylinder|bullet_in_mag|bullet_in_chamber|bullet_chain|bullet_1|bullet)$/i;
 const needMag=!all.has('magazine')&&!all.has('mag');
 const variantPivot=/^(?:stock_default|oem_stock_.*|handguard_default|handguard_tactical|oem_handguard_a2|oem_barrel_cannon|bipod_right2?|bipods_right2?|magzine|cylinder_crane)$/;
 const offhand=item.id==='bf1:sw_model3';
 const split=k=>variantPivot.test(k)||(offhand&&k==='grip')||(needMag&&extraMagazine.test(k))||(hasPack&&k==='bag')||animated.has(k)||/^(root|magazine|mag|additional_magazine|muzzle_flash|.*_pos|(?:left|right)_?hand)$/i.test(k);
 const moving=rig(art,res,baseMaterial(res,maps.gun),[w,h,mask],split);
 const joints=Object.fromEntries(moving.map(j=>[j.name,j]));
 let tank;
 if(hasPack&&joints.bag){
  // The canisters ride on the player's back, independent of the hand clip.
  tank=group(parent);tank.scale.setScalar(d.third);tank.add(joints.bag);
  // Align the actual leather back plate rather than the hose extremity.
  if(item.id==='bf1:m2_2')tank.position.set(10*d.third,6.3,2.015-9.475*d.third);
  else tank.position.set(0,6+5*d.third,2.015-7.75*d.third);
 }
 const left=moving.find(b=>cleanName(b.name)==='lefthand'),right=moving.find(b=>cleanName(b.name)==='righthand');
 const extra=joints.additional_magazine,magazine=joints.magazine||joints.mag;
 if(extra&&magazine&&!extra.children.length){
  for(const sub of magazine.children)extra.add(sub.clone(true))
 }
 const staticRoot=joints.root||art;
 const handOnly=item.id==='bf1:handgun';
 let muzzle=joints.muzzle_flash,notes=[],scope;
 function fallback(s){
  // The TEC-9 stock rails meet the latch at the rear of the receiver. The
  // Winchester swaps the whole octagonal barrel (21 or 26 pixels long).
  if((s==='stock'&&item.id==='suffuse:tec9')||(s==='muzzle'&&item.id==='tacz:m1866')){
   const reference=group(art);
   if(s==='stock')reference.position.set(.00421,24-9.92642,4.98652);
   else reference.position.set(0,14,adapters.has('oem_barrel_cannon')?-25.875:-20.875);
   staticRoot.attach(reference);approx.delete(s);return reference
  }
  // Measured on the receiving surfaces of models which have no named socket.
  const measured={'gz:classic_rpk74':{stock:[0,7.58,9.5]},'suffuse:usp45':{scope:[-.14,12.64,3.5]},
   'suffuse:usp45_black':{scope:[-.14,12.64,3.5]},'suffuse:ash12':{laser:[0,10.39,-7]},
   'tacz:fn_evolys':{laser:[0,12.7,-8.5]}}[item.id]?.[s];
  if(measured){
   const [x,y,z]=measured,socket=group(art);
   socket.position.set(-x,24-y,z);
   (s==='scope'&&joints.bone2||staticRoot).attach(socket);return socket
  }
  const b=bounds(art),root=group(staticRoot),c=b.getCenter(vec());
  if(s==='muzzle'&&muzzle){muzzle.add(root);return root}
  if(!Number.isFinite(b.min.x))return root;
  if(s==='stock')c.set(0,b.min.y+.68*(b.max.y-b.min.y),b.min.z+1.8);
  if(s==='scope')c.set(0,b.max.y-.28,c.z-1.6);
  if(s==='laser')c.set(b.min.x+.14,c.y+.18,c.z+1.8);
  if(s==='grip')c.set(0,c.y-.05,c.z+(b.max.z-b.min.z)*.22);
  root.position.copy(staticRoot.worldToLocal(c));return root
 }
 // Use one transform for both the attachments and their on-screen markers.
 // Scope reticles are rendered in a separate ADS pass, often many blocks from the optic.
 function exteriorBounds(object){
  object.updateWorldMatrix(true,true);
  const box=new T.Box3();
  function walk(o){
   if(!o.visible||/^division(_2)?$/.test(o.name))return;
   if(o.isMesh){
    const pos=o.geometry.attributes.position,v=vec();
    for(let i=0;i<pos.count;i++)box.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld))
   }
   for(const child of o.children)walk(child)
  }
  walk(object);return box
 }
 const sockets={},closeups={},approx=new Set(),attached=new Map();
 const omitted=new Set(item.id==='suffuse:ash12'?['laser']:handOnly?['muzzle']:[]);
 function socket(s){
  if(!sockets[s]){
   const joint=joints[s+'_pos'];
   if(!joint)approx.add(s);
   sockets[s]=joint||fallback(s)
  }
  return sockets[s]
 }
 const available=window.WZ_GUNSMITH.guns[item.id]?.allow||[];
 for(const slot of available)if(slot!=='extended_mag')socket(slot);
 for(const part of parts){
  if(!part.shape){
   if(part.slot==='extended_mag'&&targetMag==='mag_standard')notes.push('此项沿用原弹匣外观');
   else if(part.adapter&&!all.has(part.adapter)&&part.adapter!=='oem_stock_removed')notes.push(['suffuse:pp19','suffuse:qbz951','suffuse:qbz951s'].includes(item.id)?'此枪托没有对应模型，机身不变':'原枪托已隐藏，没有替换模型');
   continue
  }
  if(!joints[part.slot+'_pos']){notes.push('游戏无对应挂点，仅应用属性');continue}
  if(part.id==='gucci_attachments:muzzle_s_gsx')notes.push('GS-X 贴图待核对');
  const slot=socket(part.slot);
  const att=group(slot);att.name=part.id;attached.set(att,part.slot);closeups[part.slot]=att;
  const pieces=rig(att,res,baseMaterial(res,part.map),part.shape,k=>part.slot==='scope'&&/^(division(_2)?|ocular(_scope(_2)?|_sight)?|hide_when_ads)$/.test(k));
  if(part.slot==='scope')scope={part,att,pieces};
  if(part.slot==='muzzle'&&part.muzzle_flash_offset){
   muzzle=group(slot);muzzle.position.z=-part.muzzle_flash_offset
  }
 }
 for(const id of Object.values(selected)){
  const flag=window.WZ_GUNSMITH_UI?.fitRisk?.(item.id,id,selected);
  if(flag?.other.length)notes.push('配件可能重叠');
  if(flag?.note==='原挂点有间隙')notes.push('原挂点有间隙')
 }
 const loader=d.alternate?.[lvl]||d.loader;
 const sequence=keys=>keys.reduce((sum,k)=>sum+(d.clips[k]?.[0]||0),0);
 const loadTime=sequence(loader),fireTime=d.clips[d.shot]?.[0]||.72;
 const idle=d.clips.static_idle;
 const gripMode=selected.grip?.match(/vertical|_vg|_kac|_td|_tango/) ? 'static_VG':'static_AFG';
 const staticGrip=find('grip')?.shape?d.clips[gripMode]:null;
 function update(mode,sec,t){
  let list=mode==='reload'?loader:mode==='fire'&&d.shot?[d.shot]:[];
  let at=sec,clip=null;
  for(const k of list){
   const c=d.clips[k];if(at<=c[0]){clip=c;break}at-=c[0]
  }
  const duration=mode==='reload'?loadTime:fireTime;
  const blend=clip?ease((duration-sec)/Math.min(.115,duration*.16))*(mode==='reload'?ease(sec/.075):1):0;
  for(const j of moving){
   const k=j.name,c=clip?.[1][k],base=staticGrip?.[1]?.[k]||idle[1][k];
   j.position.set(0,0,0);j.quaternion.identity();j.scale.setScalar(1);j.visible=true;
   if(k==='additional_magazine'){
    j.visible=!!(mode==='reload'&&c&&at>=(c[2][0]?.[0]??c[0][0]?.[0]??c[1][0]?.[0]??0));
    if(!j.visible)continue
   }
   if(base)shootPose(j,base,idle[0]?t%idle[0]:0,1);
   if(c&&blend){
    const bp=j.position.clone(),bq=j.quaternion.clone(),bs=j.scale.clone();
    shootPose(j,c,at,1);j.position.lerp(bp,1-blend);j.quaternion.slerp(bq,1-blend);j.scale.lerp(bs,1-blend)
   }
   if(d.clips.spin&&mode==='fire'&&d.clips.spin[1][k])shootPose(j,d.clips.spin[1][k],sec%Math.max(.033,d.clips.spin[0]),1)
  }
 }
 update('',0,0);
 for(const [slot,att] of Object.entries(closeups)){
  const box=exteriorBounds(att);
  if(box.isEmpty()){delete closeups[slot];continue}
  const c=group(att);c.position.copy(att.worldToLocal(box.getCenter(vec())));closeups[slot]=c
 }
 if(available.includes('extended_mag')){
  const owner=['magazine','mag','magzine','mags','right_mag','left_mag','mag_a','cylinder','cylinder_crane','cranecylinder','bullet_in_mag','bullet_in_chamber','bullet_chain','bullet_1','bullet'].map(k=>joints[k]).find(m=>m&&!exteriorBounds(m).isEmpty());
  const magBounds=owner&&exteriorBounds(owner);
  if(magBounds&&!magBounds.isEmpty()){
   const p=magBounds.getCenter(vec());
   sockets.extended_mag=group(owner);sockets.extended_mag.position.copy(owner.worldToLocal(p))
  }else socket('extended_mag')
 }
 // Native adapters sometimes swap a built-in mesh rather than introducing a new part.
 for(const [slot,candidates] of Object.entries({
  stock:offhand&&!selected.stock?['grip']:[stockPart?.adapter,'stock_default'],
  grip:[find('grip')?.adapter,'bipod_right','bipods_right','bipod_right2','bipods_right2','handguard_tactical','handguard_default'],
  muzzle:[find('muzzle')?.adapter]
 })){
  if(!sockets[slot]||(!approx.has(slot)&&!(offhand&&slot==='stock')))continue;
  for(const k of candidates){
   const owner=joints[k];if(!owner)continue;
   const b=exteriorBounds(owner);if(b.isEmpty())continue;
   const pivot=group(owner);pivot.position.copy(owner.worldToLocal(b.getCenter(vec())));
   sockets[slot]=pivot;approx.delete(slot);break
  }
 }
 // Calculate only on selecting or changing a loadout, never on each animation frame.
 const pins=config.bench?surfacePins(art,sockets,attached,omitted,selected):sockets;
 const initial=vec();
 const localPoint=(j,pt)=>toLocal(anchor,j,pt);
 const baseLeft=left?localPoint(left,vec()):vec();
 const baseRight=right?localPoint(right,vec()):vec();
 const standard=handOnly?new T.Box3(vec(-1,-1,0),vec(1,1,1)):exteriorBounds(art);
 const front=Math.max(2,standard.max.z),back=Math.max(0,-standard.min.z);
 const restLeft=baseLeft.clone();restLeft.x=clamp(restLeft.x,-1.5,1.65);
 restLeft.y=clamp(restLeft.y,-2.5,2.8);restLeft.z=clamp(restLeft.z,-1.2,Math.min(8.1,front));
 if(selected.grip&&joints.grip_pos&&find('grip')?.shape){
  restLeft.copy(localPoint(joints.grip_pos,vec(0,1.8,0)));restLeft.z=Math.min(restLeft.z,8.45)
 }
 function hands(mode,f){
  const R=initial.clone(),L=restLeft.clone();
  if(mode==='reload'||handOnly){
   const deltaL=localPoint(left,vec()).sub(baseLeft);
   const travel=mode==='reload'?ease(f/.055)*(1-ease((f-.9)/.1)):1;
   L.addScaledVector(deltaL,travel);
   R.addScaledVector(localPoint(right,vec()).sub(baseRight),travel)
  }
  // The main hand stays on the grip even on clips with no separate wrist channel.
  const j=joints.root;
  if(j&&!handOnly){
   const grip=localPoint(j,j.userData.anchor.clone());
   R.copy(grip);
   if(item.id==='bf1:wex'){
    R.copy(localPoint(j,j.userData.valve.clone()));
    L.copy(localPoint(j,j.userData.support.clone()))
   }
  }
  return [anchor.localToWorld(R),anchor.localToWorld(L)]
 }
 if(joints.root){
  joints.root.userData.anchor=toLocal(joints.root,anchor,vec());
  if(item.id==='bf1:wex'){
   joints.root.userData.valve=toLocal(joints.root,art,vec(8,19,10));
   joints.root.userData.support=toLocal(joints.root,art,vec(8,19,1))
  }
 }
 return {standard,anchor,scope,tank,sockets,pins,attached,omitted,closeups,approx,joints,moving,hands,update,fireTime,loadTime,front,back,notes,handOnly,muzzle,baseLeft,raw,art,selected}
}


// The skin contains exactly one 4×12×4 cuboid per arm. Nothing is spliced
// into the sleeve. Solve for joint rotations and the original shoulder pivots.
function rigidPlayerArms(bones,right,left){
 const origin=vec(),v=vec(),u=vec(),temp=vec(),basis=quat(),inverse=quat();
 const frame=(o,p,w,h,d)=>({o,offset:p,half:[w,h,d],center:vec(),axes:[vec(),vec(),vec()]});
 const arms=[frame(right,vec(-1,4,0),2,6,2),frame(left,vec(1,4,0),2,6,2)];
 const chest=frame(bones.body,vec(0,6,0),4,6,2),head=frame(bones.head,vec(0,-4,0),4,4,4);
 function update(b){
  const {o,offset,axes}=b;
  b.center.copy(offset).applyQuaternion(o.quaternion).add(o.position).add(v.setFromMatrixPosition(o.parent.matrix));
  axes[0].set(1,0,0);axes[1].set(0,1,0);axes[2].set(0,0,1);
  for(const a of axes)a.applyQuaternion(o.quaternion)
 }
 const delta=vec(),axis=vec();
 function radius(box,n){
  const [a,b,c]=box.axes,[x,y,z]=box.half;
  return x*Math.abs(n.dot(a))+y*Math.abs(n.dot(b))+z*Math.abs(n.dot(c))
 }
 // Minimum displacement along a prescribed direction, using the 15
 // separating axes of two oriented boxes. Also used by the motion audit.
 function clear(a,b,dir){
  delta.subVectors(a.center,b.center);
  let bound=Infinity;
  function test(n){
   const dot=n.dot(delta),r=radius(a,n)+radius(b,n);
   if(Math.abs(dot)>=r-.00001)return false;
   const speed=n.dot(dir);
   if(Math.abs(speed)>1e-6)bound=Math.min(bound,(r-Math.sign(speed)*dot)/Math.abs(speed));
   return true
  }
  for(const n of a.axes)if(!test(n))return 0;
  for(const n of b.axes)if(!test(n))return 0;
  for(const x of a.axes)for(const y of b.axes){
   axis.crossVectors(x,y);if(axis.lengthSq()>1e-8&&!test(axis.normalize()))return 0
  }
  return bound+.001
 }
 function seat(b,side){
  const {o}=b;
  // Coordinates are in the player's unscaled bind space, +Y points down.
  origin.set(side,0,0).applyQuaternion(o.quaternion).add(o.position).add(v.setFromMatrixPosition(o.parent.matrix));
  origin.sub(bones.body.position).applyQuaternion(inverse);
  const dir=vecY.clone().applyQuaternion(o.quaternion).applyQuaternion(inverse);
  const inward=Math.max(0,-side*dir.x);
  const forward=clamp(inward*2.6);
  origin.x=side*clamp(origin.x*side,5.96,6.32);
  origin.y=clamp(origin.y,1.95,3.06);
  origin.z=clamp(origin.z,-2.13,-.17-1.87*forward);
  // Redirect an inward-pointing wrist around the front, never through the ribs.
  const limit=Math.max(.022,-dir.z*.5);
  if(inward>limit){
   const target=vec(-side*limit,dir.y,-Math.sqrt(Math.max(.001,1-dir.y*dir.y-limit*limit))).normalize();
   basis.setFromUnitVectors(dir.applyQuaternion(bones.body.quaternion),target.applyQuaternion(bones.body.quaternion));
   o.quaternion.premultiply(basis)
  }
  o.position.copy(origin).applyQuaternion(bones.body.quaternion).add(bones.body.position)
   .sub(v.setFromMatrixPosition(o.parent.matrix)).sub(u.set(side,0,0).applyQuaternion(o.quaternion));
  update(b);
  const away=u.set(side,0,-.31*forward).normalize().applyQuaternion(bones.body.quaternion);
  for(const box of [chest,head]){
   const d=clear(b,box,away);
   if(d){o.position.addScaledVector(away,d);b.center.addScaledVector(away,d)}
  }
 }
 function fit(first){
  inverse.copy(bones.body.quaternion).invert();
  if(!first){update(chest);update(head)}
  for(let i=0;i<2;i++){
   const a=arms[i];
   if(!a.o.visible)continue;
   if(first)update(a);else seat(a,i?1:-1)
  }
  if(!right.visible||!left.visible)return;
  const out=temp.set(1,0,0).applyQuaternion(bones.body.quaternion);
  // Mirror long grips through the same pair of shoulders. Keep a full
  // palm between the two wrists instead of drawing an additional avatar.
  for(let j=0;j<4;j++){
   const gap=clear(arms[1],arms[0],out);
   if(!gap)break;
   for(let i=0;i<2;i++){
    const b=arms[i],o=b.o,side=i?1:-1;
    if(gap>.28&&j<3){
     const center=b.center.clone().addScaledVector(b.axes[1],-4);
     const aim=b.axes[1].clone().addScaledVector(out,side*Math.min(.45,gap/14)).normalize();
     o.quaternion.premultiply(basis.setFromUnitVectors(b.axes[1],aim));
     o.position.copy(center).sub(v.setFromMatrixPosition(o.parent.matrix)).sub(v.set(side,0,0).applyQuaternion(o.quaternion));
     if(first)update(b);else seat(b,side)
    }else{
     o.position.addScaledVector(out,side*.5*gap);update(b)
    }
   }
  }
 }
 return {fit,pieces:[],arms,chest,head,clear}
}

// Keep moving receiver, stock, blade and magazine geometry clear of the
// sleeve. Cache one vertex per occupied subpixel cell of each rigid mesh.
const armSurfaces=new WeakMap();
function sleeveClearance(model,arm,side,blade=false){
 let meshes=armSurfaces.get(model);
 if(!meshes){
  meshes=[];
  model.traverse(o=>{
   if(!o.isMesh||!o.geometry.attributes.position)return;
   const coords=o.geometry.attributes.position,seen=new Set(),points=[];
   for(let j=0;j<coords.count;j++){
    const x=coords.getX(j),y=coords.getY(j),z=coords.getZ(j);
    const key=Math.round(x*2)+Math.round(y*2)*4096+Math.round(z*2)*16777216;
    if(!seen.has(key)){seen.add(key);points.push(x,y,z)}
   }
   meshes.push([o,new Float32Array(points)])
  });
  armSurfaces.set(model,meshes)
 }
 arm.updateWorldMatrix(true,false);model.updateWorldMatrix(true,true);
 const inv=arm.matrixWorld.clone().invert(),mat=new T.Matrix4();
 let dist=0;
 for(const [o,p]of meshes){
  let draw=true;
  for(let node=o;node;node=node.parent)if(!node.visible){draw=false;break}
  if(!draw)continue;
  const e=mat.multiplyMatrices(inv,o.matrixWorld).elements;
  for(let i=0;i<p.length;i+=3){
   const x=p[i],y=p[i+1],z=p[i+2];
   const h=e[1]*x+e[5]*y+e[9]*z+e[13];
   if(h>6.45||h< -2)continue;
   const a=-side*(e[0]*x+e[4]*y+e[8]*z+e[12]-side);
   if(Math.abs(a)>4.8)continue;
   const b=-(e[2]*x+e[6]*y+e[10]*z+e[14]);
   if(Math.abs(b)>4.8)continue;
   if(blade){
    const edge=Math.min(h+2,2.3-Math.abs(a),2.3-Math.abs(b));
    dist=Math.max(dist,Math.min(edge*2.7,6.28-h));continue
   }
   // A slide away from one receiver face may bring a second face into
   // contact. Include the swept volume, with a soft edge to avoid jumps.
   const enter=Math.max(0,(-2-a)/.72,(-2-b)/.69);
   const exit=Math.min((1.98-a)/.72,(1.98-b)/.69,(6.32-h)/.48);
   if(enter>=exit)continue;
   const contact=Math.min(1,Math.max(0,(2.66-enter)/1.25),Math.max(0,(exit-enter)*1.7));
   dist=Math.max(dist,exit*contact)
  }
 }
 return Math.max(0,dist)
}

// Per-model clearance offsets chosen against the full reload, in player pixels.
const gunOffsets={
 "bf1:de_lisle":[[-0.8,-0.8,-0.4,-0.25,0.45],[-7.2,13,-2.3,2,10,-1]],
 "bf1:f_faust":[[1.2,1.45,1.9,-0.65,-2],null],
 "bf1:lewis":[[-1.2,1.3,0.72,-0.8,0.5],null],
 "bf1:m2_2":[[0.65,0.8,0.6,0,-0.7],[-7,13,1,3.8,14,2]],
 "bf1:martini":[[-0.8,-0.8,-0.4,-0.25,0.45],[-9.2,12.4,3,6.4,12,3]],
 "bf1:mg0815":[[0.7,-1.2,1.6,0.45,-0.9],[-7.2,13,-2.3,2,10,-1]],
 "bf1:mg42":[[1.2,1.45,1.9,-0.65,-2],null],
 "bf1:mhgl":[null,[-9,15,1.5,4,11,3]],
 "bf1:obrez":[[-0.8,-0.8,-0.4,-0.25,0.45],null],
 "bf1:rorsch_mk4":[[-0.8,-0.8,-0.4,-0.25,0.45],null],
 "bf1:rsc1917":[[0.7,-1.2,1.6,0.45,-0.9],[-7,13,1,3.8,14,2]],
 "bf1:vp1915":[[0.72,0,1.2,0.4,-0.4],[-6.3,14,2,3,11,-3]],
 "bf1:wex":[[0,1.4,0.45,-0.5,-1],null],
 "gz:m16a2":[[0.65,0.8,0.6,0,-0.7],null],
 "gz:t97nsrg3":[[0,1.4,0.45,-0.5,-1],null],
 "rebel:fmc":[[-0.8,-0.8,-0.4,-0.25,0.45],[-9.2,12.4,3,6.4,12,3]],
 "rebel:mta":[[-1.2,1.3,0.72,-0.8,0.5],[-9.2,12.4,3,6.4,12,3]],
 "rebel:rs1mahe":[[0,1.4,0.45,-0.5,-1],null],
 "rebel:t70th":[[0.25,0.55,0.72,-0.8,0.5],[-9,15,1.5,4,11,3]],
 "suffuse:aiyasinrpg":[[0.95,1.7,1.15,0.4,-1.15],null],
 "suffuse:ash12":[[0.95,1.7,1.15,0.4,-1.15],null],
 "suffuse:aw50":[[-0.8,-0.8,-0.4,-0.25,0.45],[-9.2,12.4,3,6.4,12,3]],
 "suffuse:dvl10":[[0.72,0,1.2,0.4,-0.4],null],
 "suffuse:gepardpdw":[[1.2,1.45,1.9,-0.65,-2],null],
 "suffuse:gm6":[[0.65,0.8,0.6,0,-0.7],null],
 "suffuse:m200":[[-1.2,1.3,0.72,-0.8,0.5],[-7,13,1,3.8,14,2]],
 "suffuse:pf98a":[null,[-7.2,13,-2.3,2,10,-1]],
 "suffuse:qbz951":[[1.2,1.45,1.9,-0.65,-2],[-9,15,1.5,4,11,3]],
 "suffuse:qbz951s":[[1.2,1.45,1.9,-0.65,-2],[-9,15,1.5,4,11,3]],
 "suffuse:qlu11":[[-0.3,0.5,1.8,0.65,-1.25],null],
 "suffuse:spas12":[[1.2,1.45,1.9,-0.65,-2],null],
 "suffuse:trapper50cal":[[-0.3,0.5,1.8,0.65,-1.25],[-10.4,12.5,1,6,12,-4]],
 "tacz:m1014":[[-1.2,1.3,0.72,-0.8,0.5],null],
 "tacz:m107":[[0.65,0.8,0.6,0,-0.7],null],
 "tacz:m16a4":[[0.65,0.8,0.6,0,-0.7],null],
 "tacz:qbz_95":[[-0.3,0.5,1.8,0.65,-1.25],null],
 "tacz:rpg7":[[-0.8,-0.8,-0.4,-0.25,0.45],[-9,15,1.5,4,11,3]],
 "tacz:timeless50":[[0.72,0,1.2,0.4,-0.4],null],
 "tacz:vector45":[[-0.8,-0.8,-0.4,-0.25,0.45],null],
 "tacz:hk_mp7a1":[[0,1.4,0.45,-0.5,-1],null],
 "tacz:hm50b":[[-0.8,-0.8,-0.4,-0.25,0.45],[-9.2,12.4,3,6.4,12,3]],
 "tacz:m1897":[[-0.8,-0.8,-0.4,-0.25,0.45],[-9,15,1.5,4,11,3]],
 "tacz:mcx_spear_lt":[null,[-4.5,14,3.5,1,14,3.6]],
 "tacz:qr_24":[[-0.8,-0.8,-0.4,-0.25,0.45],null]
};
function gunPose(root,A,G,room,d,item,mode,sec,f,t,first){
 const {bones,right,left}=A;
 const profile=room.players[d.profile]||room.players.rifle_default;
 const name=mode==='reload'?'reload_upper':mode==='fire'?'normal_fire_upper':'hold_upper';
 const clip=profile[name]||profile.hold_upper;
 const at=mode==='reload'?f*clip[0]:mode==='fire'?Math.min(sec,clip[0]):t%clip[0];
 const track=(bone,i)=>LabStrike.curve(clip[1][bone]?.[i]||[],at,vec(),0);
 const torso=track('torso',0),head=track('head',0),arm=track('right_arm',0);
 const fire=mode==='fire',fast=fire?sin(PI*clamp(sec/.21)):0,load=mode==='reload'?sin(PI*f):0;
 const yaw=clamp(torso.y,-1.05,.35);
 bones.body.rotation.set(torso.x*.68,-yaw,-torso.z*.43,'ZYX');
 bones.body.position.z=-1.05;
 bones.head.rotation.set(head.x+.04+.13*load,-head.y,-head.z,'ZYX');bones.head.position.z=-1.3;
 if(!first)A.seated();
 const shoulder=(sgn)=>!first?A.shoulder(sgn):vec(sgn*5,21.5,1.1).sub(vec(0,22,1.1)).applyAxisAngle(vecY,yaw).add(vec(0,22,1.1));
 const rs=shoulder(-1),ls=shoulder(1);
 const mount=G.anchor,change=track('right_arm',1);
 const drift=sin(t*1.9)*.085,minor=arm.x+PI/2;
 const launcher=G.back>17;
 const large=d.profile==='minigun',thrust=item.id==='bf1:lunge_mine'||item.id==='bf1:syringe';
 const push=fire&&thrust?sin(PI*f):0;
 mount.position.set((launcher?-5.04:first?-3.58:-3.12)+load*.35+change.x*.05,large?16.2:21.75+drift-clamp(minor*1.75,-1.55,1.55)-load*.8,large?7.5:8.35+push*3.5-.45*fast);
 mount.rotation.set(large?-.09:-.012+.012*sin(t*1.9)-fast*.052+clamp(minor*.33,-.12,.19),-.014+arm.y*.14,arm.z*.27,'YXZ');
 if(!first){
  const heavy=/:(pkm|pkp|mg0815|qlu11|rs1mahe|fmc|mta|t70th|pf98a|hm50b|wex)$/.test(item.id);
  const tube=/:(pf98a|t70th|wex|rpg7)$/.test(item.id);
  if(!large&&!tube){
   mount.position.x-=.53+.36*load;
   mount.position.y-=.53+1.27*load;
   mount.position.z+=.46+.4*load
  }
  if(heavy||tube){
   mount.position.y+=tube?2.57:1.54;
   mount.position.z+=heavy?1.27:.5;
   if(!tube)mount.position.x+=.53;
   ls.z-=1.5;rs.y-=.82
  }
 }
 if(item.id==='rebel:bq01'){mount.rotation.y+=.95;mount.position.y-=1.5*load}
 if(G.handOnly)mount.position.set(-3.6,21.8+fast*.35,8.35-.55*fast);
 if(item.id==='bf1:wex')mount.position.z-=3.8;
 if(G.tank){
  if(G.tank.parent!==bones.body)bones.body.add(G.tank);
  G.tank.visible=!first
 }
 if(!first&&item.id==='rebel:t70th'){
  mount.position.y-=3.8;mount.position.x+=.12;mount.position.z+=.12;
  // The arms sit inside the turret and fold inwards at its controls.
  rs.set(-4.4,21.7,1.3);ls.set(3.4,21.7,1.3)
 }
 if(!first&&item.id==='tacz:hm50b'){
  mount.position.z+=2.65*load+.46;mount.position.y-=1.12;
  ls.z-=2.1*load;ls.x+=1.15*load;
 }
 const trim=gunOffsets[item.id]?.[+first];
 if(trim&&!first){
  mount.position.x+=trim[0];mount.position.y+=trim[1];mount.position.z+=trim[2];
  rs.y+=trim[3];ls.z+=trim[4]
 }
 G.update(mode,sec,t);
 mount.updateWorldMatrix(true,true);
 const [R,L]=G.hands(mode,f).map(v=>root.worldToLocal(v));
 if(G.handOnly){R.copy(mount.position);R.z+=first?2:0;R.y+=first?1.1:0;L.set(2.6,17.9,8.2).lerp(L,load)}
 if(!first){
  R.y-=1.94;L.y-=2.1*(1-load*.57);ls.y-=.74;
  rs.y-=.45;
  R.x-=1.31;L.x+=1.22;
  // Translate the grip and rigid receiver together. Slide the support
  // palm along the fore-end if the authored forward grip is beyond reach.
  const shift=R.clone().sub(rs);
  if(shift.length()>9.28||shift.length()<7.9){
   shift.setLength(clamp(shift.length(),7.9,9.28)).add(rs).sub(R);
   mount.position.add(shift);R.add(shift);L.add(shift)
  }
  if(L.distanceTo(ls)>9.35){
   const wanted=L.clone();
   if(!load){
    const rail=R.clone().sub(wanted);
    const best=clamp(ls.clone().sub(wanted).dot(rail)/Math.max(.001,rail.lengthSq()));
    L.addScaledVector(rail,best);
    if(L.distanceTo(ls)<9.35){
     let lo=0,hi=1;
     for(let j=0;j<7;j++){const mid=(lo+hi)*.5;if(L.clone().lerp(wanted,mid).distanceTo(ls)>9.35)hi=mid;else lo=mid}
     L.lerp(wanted,lo)
    }
   }
   if(L.distanceTo(ls)>9.35)L.sub(ls).setLength(9.35).add(ls)
  }
  A.point(right,R,rs);A.point(left,L,ls);
  if(!G.handOnly){
   A.elbows.fit(false);
   // The grip follows the palm even if the original motion reaches beyond
   // the fixed arm. The support hand can move along the fore-end.
   const correction=toLocal(root,right,vec(-1,8.89,0)).sub(R);
   mount.position.add(correction);
   const extra=Math.min(2.93,sleeveClearance(mount,right,-1));
   const slide=vec(.72,.48,-.69).applyQuaternion(right.quaternion).applyQuaternion(A.body.quaternion).multiplyScalar(extra);
   mount.position.add(slide);
   A.point(left,L.add(correction).add(slide),ls)
  }
 }else{
  R.y-=1.85;R.x-=1.32;L.y-=2.24*(1-load*.47);L.x+=1.49;
  const [x,y,z,X,Y,Z]=trim||[-7.9,14.8,-.72,5.2,13.64,-.86];
  A.point(right,R,vec(Math.min(x,-7.9),Math.min(y,12.5),z),.69);A.point(left,L,item.id==='bf1:mg0815'?vec(7.1,10,-1.5):vec(Math.max(X,7.8),Math.min(Y,11.9),Z),.69)
 }
 if(item.id==='tacz:hm50b'){
  const slide=mode==='reload'?ease((f-.452)/.079)*ease((.709-f)/.076):0;
  const dx=G.joints.root.getWorldQuaternion(quat()).premultiply(root.getWorldQuaternion(quat()).invert());
  G.anchor.userData.loadSlide=slide?vec(slide).applyQuaternion(dx):null
 }
 A.elbows.fit(first);
 if(first&&!G.handOnly){
  for(const arm of [right,left]){
   const side=arm===right?-1:1,depth=sleeveClearance(mount,arm,side);
   if(depth<.01)continue;
   // First-person pivots can swing outside the frustum. Rotate about the
   // palm instead of lengthening the forearm to pass a moving magazine.
   const palm=vec(side,9.18,0),fixed=palm.clone().applyQuaternion(arm.quaternion).add(arm.position);
   arm.quaternion.multiply(quat().setFromAxisAngle(vec(.69,0,-side*.72).normalize(),-Math.min(.56,depth*.184)));
   arm.position.copy(fixed).sub(palm.applyQuaternion(arm.quaternion));
   const dist=Math.min(2.75,sleeveClearance(mount,arm,side));
   arm.position.add(vec(side*.72,-.48,.69).applyQuaternion(arm.quaternion).multiplyScalar(dist))
  }
  A.elbows.fit(true)
 }
 return fast
}
function handWeapon(root,res,d,maps){
 const m=model(res,'melee',d,maps,0,{}),handle=group(root),axis=group(handle);
 axis.add(m.host);
 // Work in the model's actual units, pinned to the lower end of the grip.
 const box=bounds(m.host),ext=box.getSize(vec());
 if(d.guard){
  axis.scale.setScalar(19/ext.y);
  axis.position.z=d.itemKey==='apocalypsenow:trash_shield'?3.25:2.06;
 }else if(d.isFist){
  axis.scale.setScalar(5.35/Math.max(ext.x,ext.y,ext.z));axis.position.z=1
 }else{
  const long=d.two||/halberd|greatsword|spear/.test(d.itemKey||'');
  const length=long?23.8:d.sprite?16.8:18.9;
  const reach=length/Math.hypot(ext.x,ext.y);
  axis.scale.setScalar(reach);
  const angle=Math.atan2(ext.y,ext.x);
  axis.rotation.z=PI/2-angle;
  // Inspect the local edge and hilt separately. The pan model is authored
  // with its handle at the top, opposite to the ordinary item sprites.
  const pan=d.itemKey==='farmersdelight:skillet';
  const h=pan?.87:d.two?.19:.145;
  if(pan)axis.rotation.z+=PI;
  const grip=vec(box.min.x+ext.x*h,box.min.y+ext.y*h,0);
  // Use the nearest solid pixel at that height, including irregular handles.
  let best=Infinity,mid=vec();const q=vec(),inv=axis.matrixWorld.clone().invert();
  m.host.traverse(b=>{
   if(!b.isMesh)return;
   const coords=b.geometry.attributes.position,matrix=inv.clone().multiply(b.matrixWorld);
   for(let i=0;i<coords.count;i++){
    q.fromBufferAttribute(coords,i).applyMatrix4(matrix);
    const dist=q.distanceToSquared(grip);
    if(dist<best){best=dist;mid.copy(q)}
   }
  });
  if(pan)mid.copy(grip);
  mid.z=0;m.host.position.sub(mid);
 }
 return {handle,axis,host:m.host}
}

// Better Combat exports PlayerAnimator tracks in ticks, not in seconds.
const shortestTurn=a=>Math.atan2(Math.sin(a),Math.cos(a));
function combatTrack(clip,key,at,fallback){
 const track=clip?.keys?.[key];
 if(!track?.length)return fallback;
 let a=track[0];
 if(at<=a[0])return a[1];
 for(let i=1;i<track.length;i++){
  const b=track[i];
  if(at<b[0]){
   let u=clamp((at-a[0])/(b[0]-a[0]));
   switch((clip.before?b:a)[2]){
    case 'EASEINQUAD':u*=u;break;
    case 'EASEOUTQUAD':u*=2-u;break;
    case 'EASEINOUTQUAD':u=u<.5?2*u*u:1-2*(1-u)**2;break;
    case 'EASEINOUTSINE':u=(1-Math.cos(PI*u))*.5;break
   }
   return mix(a[1],b[1],u)
  }
  a=b
 }
 return a[1]
}
function meleePose(root,A,M,d,swing,mode,f,t,first,second=null,off=false){
 const {body,bones,right,left}=A,clip=mode&&swing?.keys?swing:null;
 const u=clip?f*clip.span:0,r=clip?.ratio||0;
 const at=clip?clip.end*(Math.min(u,r)/clip.mult+Math.max(0,Math.min(u,1)-r)*(1-r)+Math.max(0,u-1)):0;
 const wind=clip?clamp(at/Math.max(1,clip.start)):0;
 const returnTime=clip?clamp((at-clip.end)/Math.max(1,clip.stop-clip.end)):0;
 const blend=(1-Math.cos(PI*wind))*.5*(.5+.5*Math.cos(PI*returnTime));
 const fallback=mode&&!clip?sin(PI*f):0,pose={};
 function read(b,k,base=0){
  const key=b+'.'+k,ang=k.length>1;
  let value=combatTrack(first?null:d.rest,key,d.rest?.end,base);
  if(clip){
   const bone=off?b.replace(/^(right|left)/,s=>s==='left'?'right':'left'):b;
   const sign=off&&['yaw','roll','x'].includes(k)?-1:1;
   const target=sign*combatTrack(clip,bone+'.'+k,at,sign*value);
   if(wind<1&&clip.previous?.[key]!=null)value=clip.previous[key];
   value+=blend*(ang?shortestTurn(target-value):target-value)
  }
  return pose[key]=ang?shortestTurn(value):value
 }
 const turn=quat().setFromEuler(new T.Euler(-.56*read('body','pitch'),clamp(read('body','yaw'),-1.34,1.34),-.46*read('body','roll'),'ZYX'));
 body.quaternion.copy(turn).multiply(flip);
 body.position.set(0,12,0).applyQuaternion(turn).add(vec(-16*read('body','x'),12+16*read('body','y'),-16*read('body','z')));
 bones.head.rotation.set(.037+.02*sin(t*1.8)+.38*read('head','pitch'),read('head','yaw'),.45*read('head','roll'),'ZYX');
 for(const side of [-1,1]){
  const arm=side<0?right:left,leg=side<0?bones.rleg:bones.lleg;
  const prefix=side<0?'right':'left',a=prefix+'Arm',l=prefix+'Leg';
  const holding=side<0||!!second;
  const lift=holding?d.guard?-.58-.91*fallback:-.79-.055*sin(t*1.55)-1.41*fallback:-.15;
  arm.position.set(read(a,'x',side*5)-side*5,read(a,'y',2)-2,read(a,'z'));
  arm.rotation.set(read(a,'pitch',lift),read(a,'yaw',0),read(a,'roll',-side*.082),'ZYX');
  arm.scale.setScalar(1);
  leg.position.set(read(l,'x',side*2.06)-side*1.9,read(l,'y',12)-12,read(l,'z'));
  leg.rotation.set(read(l,'pitch',side*.14),read(l,'yaw',side*.14),read(l,'roll',-side*.055),'ZYX')
 }
 A.seated();
 // Hold the lowest sole on the training floor even at full follow-through.
 let low=Infinity;
 for(const leg of [bones.rleg,bones.lleg]){
  const ankle=vec().setFromMatrixPosition(leg.parent.matrix).add(leg.position);
  for(const x of [-2,2])for(const z of [-2,2]){
   const p=vec(x,12,z).applyQuaternion(leg.quaternion).add(ankle).applyQuaternion(body.quaternion);
   low=Math.min(low,p.y)
  }
 }
 body.position.y=-low;
 left.visible=!first||!!second||d.two||!!clip?.keys['leftItem.pitch'];
 A.elbows.fit(false);
 function equip(m,arm,name,side){
  const q=body.quaternion.clone().multiply(arm.quaternion),tool=m.handle;
  const p=toLocal(root,arm,vec(side,9.25,0));
  if(d.guard||d.isFist){
   tool.position.copy(p);tool.quaternion.copy(q).multiply(flip);
   if(d.guard){tool.position.y+=2.8;tool.quaternion.setFromAxisAngle(vecY,-.35+.35*fallback);tool.position.z+=1.4*(1-fallback)}
   return
  }
  // Rotate about the palm. Keep the grip within the 4px hand when a
  // mod's held-item transform assumes a different length of hilt.
  q.multiply(quat().setFromEuler(new T.Euler(-PI/2,PI,0)));
  const offset=vec(read(name,'x'),read(name,'y'),read(name,'z')).multiplyScalar(.27).clampLength(0,.93);
  tool.position.copy(p).add(offset.applyQuaternion(q));
  q.multiply(quat().setFromEuler(new T.Euler(read(name,'pitch',-.27-.92*fallback),read(name,'yaw'),read(name,'roll'),'ZYX')));
  const forward=vecY.clone().applyQuaternion(arm.quaternion).applyQuaternion(body.quaternion);
  const blade=vecY.clone().applyQuaternion(q);
  if(blade.dot(forward)<.04){
   const target=blade.clone().addScaledVector(forward,-blade.dot(forward)).normalize().addScaledVector(forward,.042).normalize();
   q.premultiply(quat().setFromUnitVectors(blade,target))
  }
  tool.quaternion.copy(q).multiply(quat().setFromAxisAngle(vecY,side*1.29));
  const extra=Math.min(d.itemKey==='apocalypsenow:scissors'?2.48:1.89,sleeveClearance(tool,arm,side,true));
  tool.position.addScaledVector(forward,extra)
 }
 equip(M,right,'rightItem',-1);
 if(second)equip(second,left,'leftItem',1);
 A.lastPose=pose;
 return clip?Math.max(0,1-Math.abs(at-clip.end*.56)/3):fallback
}

// TaCZ uses two independent fields of view. The ocular mesh writes the stencil,
// so a canted sight or a square window does not get a circular substitute.
function collimator(host,res,renderer,scene,world,orbit,G,d){
 const scope=G.scope,part=scope?.part,levels=part?.modes||[d.iron],eye=new T.PerspectiveCamera(45,1,.004,90);
 const mask=[],marks=[],hidden=[],materials=new Set();
 const gunLayer=1;
 // DBAL-A² is a tilted laser. Its source mesh uses a 4096-unit beam with
 // the emitter at [−.6919,.37096,−8.92607] and the cap texel at (68,75).
 let laser,clearLaser;
 if(part?.id==='suffuse:sight_dbala2'){
  const geom=res.hold(new T.CylinderGeometry(.003,.003,1,8)),dot=res.hold(new T.SphereGeometry(.024,12,8));
  for(const g of [geom,dot]){
   const attr=g.attributes.uv;
   for(let i=0;i<attr.count;i++)attr.setXY(i,68.5/128,1-75.5/128)
  }
  const line=draw(scene,geom,res.hold(new T.MeshBasicMaterial({map:part.map,transparent:true,opacity:.72})));
  const spot=draw(scene,dot,res.hold(new T.MeshBasicMaterial({map:part.map,color:new T.Color(2,2,2)})));
  clearLaser=()=>scene.remove(line,spot);
  line.layers.set(1);spot.layers.set(1);line.visible=spot.visible=false;
  laser=(on)=>{
   line.visible=spot.visible=on;
   if(!on)return;
   const start=scope.att.localToWorld(vec(.6919,-.37096,-8.92607));
   spot.position.copy(eye.getWorldDirection(vec())).multiplyScalar(8).add(eye.position);
   const span=spot.position.clone().sub(start);
   line.position.lerpVectors(start,spot.position,.5);line.scale.y=span.length();
   line.quaternion.setFromUnitVectors(vecY,span.normalize())
  }
 }
 const lens=part?.lens||{},buf=maskTarget(),screen=new T.Vector2();
 function maskTarget(){
  if(!scope)return null;
  const target=res.hold(new T.WebGLRenderTarget(1,1,{depthBuffer:true}));
  return target
 }
 const glassUniforms={image:{value:buf?.texture},screen:{value:screen},thermal:{value:lens.vision_mode==='THERMAL_WHITE_HOT'?1:lens.vision_mode==='THERMAL_IRONBOW'?2:0},
  dye:{value:new T.Color(lens.tint||'#93c1dc')},amount:{value:lens.tint_strength??.08}};
 function polish(m){
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,glassUniforms);
   shader.fragmentShader='uniform sampler2D image; uniform vec2 screen; uniform int thermal; uniform vec3 dye; uniform float amount;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 p=gl_FragCoord.xy/screen;
    vec3 c=texture2D(image,p).rgb;
    float v=dot(c,vec3(.299,.587,.114));
    if(thermal==1)c=vec3(sqrt(v)*1.5);
    else if(thermal==2)c=mix(mix(vec3(.035,.02,.11),vec3(.93,.085,.005),min(v*7.,1.)),vec3(1.,.94,.37),smoothstep(.14,.46,v));
    else c=mix(c,c*dye,amount);
    diffuseColor.rgb=c;
   `)
  }
 }
 function illuminate(m){
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    if(diffuseColor.r>diffuseColor.g*1.35 || diffuseColor.g>diffuseColor.r*1.35)diffuseColor.rgb*=2.65;`)
  }
 }
 orbit.traverse(o=>{if(o.isMesh){o.layers.set(gunLayer);materials.add(o.material)}});
 scene.children.forEach(o=>{if(o.isLight)o.layers.enable(gunLayer)});
 eye.layers.set(gunLayer);world.layers.enable(gunLayer);
 for(const o of scope?.pieces||[]){
  if(o.name==='hide_when_ads'){hidden.push(o);continue}
  const glass=o.name.startsWith('ocular');
  const mat=res.hold(new T.MeshBasicMaterial({map:glass?null:part.map,side:T.DoubleSide,
   depthWrite:false,depthTest:false,colorWrite:true,alphaTest:glass?0:.16,
   stencilWrite:true,stencilRef:1,stencilFunc:glass?T.AlwaysStencilFunc:T.EqualStencilFunc,
   stencilZPass:glass?T.ReplaceStencilOp:T.KeepStencilOp}));
  if(glass)polish(mat);else illuminate(mat);
  o.traverse(m=>{if(m.isMesh){
   if(glass)mask.push({o,m,mat,base:m.material});
   else{marks.push({o,m});m.material=mat;m.visible=false}
  }})
 }
 for(const m of materials){m.stencilRef=1;m.stencilFunc=T.NotEqualStencilFunc;m.stencilWrite=false}
 let active=false,index=0,channel=-1;
 const ctl=host.ctl('aim'),next=host.ctl('power'),tag=host.querySelector('.aw-power');
 if(!ctl)return;
 const allowed=!G.handOnly&&!otherActions[host.dataset.key];
 const label=part?window.WZ_GUNSMITH.attachments[part.id].name:'机械瞄具';
 const refresh=()=>{
  const power=levels[index][0]+'×';
  ctl.hidden=!allowed;ctl.setAttribute('aria-pressed',String(active));ctl.title=active?'退出瞄准':'开镜瞄准 · 鼠标右键';
  ctl.querySelector('b').textContent=active?'收镜':'开镜';
  next.hidden=!allowed||levels.length<2;next.textContent=power+' ⇄';
  next.title='切换到 '+levels[(index+1)%levels.length][0]+'×';
  host.dataset.power=power;host.dataset.aim=String(active);host.dataset.stops=levels.length;
  tag.textContent=label+'   '+power;tag.hidden=!active
 };
 function set(on,i=index){
  active=allowed&&!!on;index=i%levels.length;refresh()
 }
 function display(on){
  const ch=on?levels[index][3]:-2;
  if(ch===channel)return;channel=ch;
  const cut=on&&mask.length>0&&marks.length>0;
  for(const m of materials)m.stencilWrite=cut;
  for(const o of hidden)o.visible=!on;
  for(const {o,m,mat,base} of mask){
   m.visible=!cut||(o.name==='ocular_scope_2'?ch===2:ch!==2);
   m.material=cut?mat:base;m.renderOrder=cut?-5:0
  }
  for(const {o,m} of marks){
   m.visible=cut&&(o.name==='division_2'?ch===2:ch!==2);m.renderOrder=3
  }
  // At the short eye relief of these models the rear hand is behind the
  // viewing plane. Cull the near sleeve when looking through their sights.
  if(['bf1:kolibri','bf1:obrez','bf1:sw_model3','rebel:t70th'].includes(host.dataset.key)){
   orbit.traverse(o=>{if(o.userData.range)o.layers.set(on?2:gunLayer)})
  }
  tag.hidden=!on;
  host.toggleAttribute('data-sighting',on);
 }
 function render(on,dx,dy,kick){
  display(on);
  if(!on){laser?.(false);renderer.render(scene,world);return}
  const [power,fov,[x,y,z,rx,ry,rz]]=levels[index],mount=scope?.att||G.art;
  world.layers.disable(gunLayer);
  world.rotation.set(.026+dy+kick*.026,dx,0,'YXZ');
  const projected=mask.length&&marks.length;
  world.zoom=power;world.updateProjectionMatrix();
  if(projected){
   renderer.getDrawingBufferSize(screen);
   buf.setSize(Math.min(1536,screen.x),Math.min(1024,screen.y));
   renderer.setRenderTarget(buf);renderer.render(scene,world);renderer.setRenderTarget(null);
   world.zoom=power>2?1:power;world.updateProjectionMatrix()
  }
  renderer.render(scene,world);
  world.layers.enable(gunLayer);
  eye.position.copy(mount.localToWorld(vec(-x,(scope?0:24)-y,z)));
  mount.getWorldQuaternion(eye.quaternion);
  eye.quaternion.multiply(quat().setFromEuler(new T.Euler(rx,ry,rz,'ZYX'))).multiply(quat().setFromAxisAngle(vec(0,0,1),PI));
  eye.rotateX(kick*-.022);eye.position.z+=kick*.022;
  eye.aspect=world.aspect;eye.fov=fov;eye.updateProjectionMatrix();
  laser?.(true);
  const background=scene.background,fog=scene.fog;
  renderer.autoClear=false;scene.background=null;scene.fog=null;
  renderer.clearDepth();renderer.render(scene,eye);
  renderer.autoClear=true;scene.background=background;scene.fog=fog
 }
 set(false);
 return {set,render,dispose(){display(false);clearLaser?.()},get power(){return levels[index][0]},get active(){return active},get index(){return index}}
}

// The trigger shares the stage clock. Never queue a backlog of shots on a slow display.
const fireSettings=new Map();
function trigger(host,item,shoot,off=false){
 const info=window.WZ_GUNSMITH.guns[item.id],tool=host.ctl(off?'offhand':'action');
 const spec=window.WZ_GUNSMITH_UI?.previewStats?.(item.id,loadout(host,item.id,{defaults:{}}));
 const modes=info.fireModes;let interval=60/Math.max(1,+spec?.rpm||+info.rpm||60);
 const count=Math.max(1,info.burstCount??3);
 const toggle=host.ctl('selector'),events=new AbortController(),opts={signal:events.signal};
 let pos=Math.max(0,modes.indexOf(fireSettings.get(item.id))),held=false,burst=0,wait=0,pointer,shots=0;
 function refresh(){
  const current=modes[pos],label=current==='auto'?'连发':current==='burst'?count+' 连点射':'单发';
  if(off)return;
  host.dataset.fire=current;
  toggle.textContent=label+(modes.length>1?' ⇄':'');
  toggle.title=(modes.length>1?'切换射击模式 · ':'')+(current==='auto'?'按住试射连续开火':current==='burst'?'按一次打一组':'每按一次开一枪');
  toggle.setAttribute('aria-label',toggle.title+' · '+label);
  toggle.setAttribute('aria-disabled',String(modes.length===1));
  tool.title=current==='auto'?'按住试射连发':label;
  tool.querySelector('b').textContent=host.dataset.paired==='true'?'右手':current==='auto'?'按住试射':'试射'
 }
 function cancel(){wait=0;held=false;burst=0;pointer=null;tool.removeAttribute('data-down')}
 function fire(){shoot();wait+=interval;host.dataset[off?'leftShots':'shots']=++shots}
 function press(){
  if(held)return;
  held=true;tool.setAttribute('data-down','');
  if(wait>0||burst)return;
  burst=modes[pos]==='burst'?count-1:0;fire()
 }
 function release(){held=false;pointer=null;tool.removeAttribute('data-down')}
 function tick(dt){
  wait-=dt;
  if(wait>0)return;
  if(burst>0||held&&modes[pos]==='auto'){
   if(burst>0)burst--;
   wait=Math.max(wait,-interval*.95);fire()
  }else wait=0
 }
 function change(){
  cancel();pos=(pos+1)%modes.length;
  fireSettings.set(item.id,modes[pos]);refresh()
 }
 tool.addEventListener('contextmenu',e=>e.preventDefault(),opts);
 tool.addEventListener('pointerdown',e=>{
  if(e.button!==0||tool.disabled||held)return;
  e.preventDefault();pointer=e.pointerId;tool.setPointerCapture(pointer);press()
 },opts);
 for(const event of ['pointerup','pointercancel','lostpointercapture'])tool.addEventListener(event,e=>{
  if(e.pointerId===pointer){if(event==='pointercancel')cancel();else release()}
 },opts);
 window.addEventListener('blur',cancel,opts);
 const canvas=host.querySelector('canvas');
 canvas.addEventListener('keyup',e=>{if(e.code==='Space')release()},opts);
 canvas.addEventListener('blur',cancel,opts);
 refresh();
 return {tick,press,release,cancel,change,refreshStats(stats){interval=60/Math.max(1,+stats?.rpm||+info.rpm||60)},dispose(){cancel();events.abort()}}
}
let shotContext;
function unlockShots(){
 if(!window.AudioContext)return;
 if(!shotContext)shotContext=new AudioContext();
 if(shotContext.state==='suspended')shotContext.resume().catch(()=>{})
}
function prepShot(host){
 if(!host.audioSrc||!shotContext||host.buffer)return;
 const a=Uint8Array.from(atob(host.audioSrc.split(',')[1]),c=>c.charCodeAt(0));
 host.buffer=shotContext.decodeAudioData(a.buffer).catch(()=>null)
}
function playShot(host){
 unlockShots();prepShot(host);
 if(!host.buffer)return false;
 const generation=host.soundGeneration,started=performance.now();
 host.buffer.then(buffer=>{
  if(!host.isConnected||!audible||generation!==host.soundGeneration||performance.now()-started>260)return;
  if(!buffer){host.stream(host.audioSrc);return}
  const active=host.activeSounds??=new Set();
  if(active.size>=6){const s=active.values().next().value;s.stop();active.delete(s)}
  const node=shotContext.createBufferSource(),gain=shotContext.createGain();
  gain.gain.value=.32;node.buffer=buffer;node.connect(gain).connect(shotContext.destination);
  active.add(node);node.onended=()=>{active.delete(node);node.disconnect();gain.disconnect()};node.start()
 });
 return true
}

// Training target. Keep a single rig and replace only the clothing resources on commit.
const rangeSlots={head:'头盔',chest:'胸甲',legs:'护腿',boots:'靴子'};
const rangeZones={head:'头部',chest:'胸部',legs:'腿部',boots:'脚部'};
const heights={head:28,chest:18,legs:8.7,boots:2.5};
const kitStore='wz_range_kit_v1';
function mannequin(host,scene,res,room,skin,refresh){
 const unit=group(scene),body=group(unit),base=group(body),parts=[],items=new Map(),suits=new Map();
 base.rotation.x=PI;base.position.y=24;
 rig(base,res,baseMaterial(res,skin),room.skin,()=>true);
 base.traverse(o=>{if(o.isMesh)parts.push(o)});
 const slots=Object.keys(rangeSlots);
 // Build the small catalogue from the same material definitions as the dressing room.
 for(const a of window.WZ_GUIDES.armor){
  if(!INDEX['armor/'+a.id])continue;
  for(const r of a.recipes){
   const p=a.pieces.find(p=>p.slot===r.slot);
   if(!p||!slots.includes(r.slot))continue;
   const key=a.id+'|'+r.variant,name=a.name+(r.variant?' · '+r.variant:'');
   if(!suits.has(key))suits.set(key,{name,kit:{}});
   const suit=suits.get(key);
   const i=Object.keys(suit.kit).length;
   suit.kit[r.slot]=r.id;
   if(!items.has(r.id))items.set(r.id,{...p,id:r.id,name:r.name,armor:r.armor,toughness:r.toughness,key,title:name,owner:a.id,variant:r.variant,layer:i})
  }
 }
 let current={},worn,clothes,dead=false,seq=0,kind='plate',editing=false,zone='chest',angle=.28,loading=false;
 const control=document.createElement('div');control.className='aw-range';
 const b=(action,title)=>'<button type="button" data-target="'+action+'">'+title+'</button>';
 control.innerHTML='<div class="aw-modes" role="group" aria-label="试射目标">'+b('plate','标靶')+b('dummy','人偶')+
 '<span class="aw-result" aria-live="polite">命中后显示伤害</span>'+b('fit','人偶换装')+'</div>'+
 '<div class="aw-zones" hidden><small>瞄准</small>'+slots.map(s=>b(s,rangeZones[s])).join('')+'</div>'+
 '<div class="aw-tailor" hidden><label class="aw-suits"><span>套装</span><select aria-label="人偶套装"></select></label>'+b('empty','全部卸下')+
 slots.map(s=>'<label><span>'+rangeSlots[s]+'</span><select data-slot-key="'+s+'" aria-label="人偶'+rangeSlots[s]+'"></select></label>').join('')+
 '<small>拖动人偶查看背面。部位可混搭，改动保存在本机。</small>'+b('done','完成换装')+'</div>'+
 '<details class="aw-rule"><summary>伤害估算说明</summary><p>取首段近距伤害，加射击模式修正后计算配件效果。标靶无护甲，靶心只作命中标记。头部按当前倍率结算，倍率为 0 时头部直击伤害为 0，四件装备合计护甲和韧性，穿甲部分直接计入。余下伤害按整合包公式乘以 A ÷（A + 护甲），单颗未穿甲伤害低于 20 时 A 取 10，否则取该伤害的一半。韧性仅展示。多弹丸按全部命中同一部位合计，不含散布、爆炸范围伤害、附魔、套装技能及其他模组加成。第一人称按准星判定，其他视角自动试射。</p></details>';
 host.querySelector('.aw-bar').after(control);
 const $=s=>control.querySelector(s),result=$('.aw-result'),select=$('.aw-suits select'),gear=$('.aw-tailor');
 const slotInputs=Array.from(gear.querySelectorAll('[data-slot-key]'));
 let menuReady=false;
 function populate(){
  if(menuReady)return;menuReady=true;
  select.add(new Option('自定义搭配',''));
  for(const [key,suit] of suits)select.add(new Option(suit.name,key));
  for(const input of slotInputs){
   const slot=input.dataset.slotKey;
   input.add(new Option('不穿戴',''));
   for(const item of items.values())if(item.slot===slot){
    const text=item.title.replace('金属套装 · ','').replace('国家军队 · ','').replace('活体套装 · ','');
    const o=new Option(text+'  +'+item.armor,item.id);o.title=item.name;input.add(o)
   }
   input.onchange=()=>equip(Object.fromEntries(slotInputs.map(o=>[o.dataset.slotKey,o.value])))
  }
  select.onchange=()=>{if(select.value)equip(suits.get(select.value).kit)}
 }
 function gearStats(){
  let armor=0,toughness=0;
  for(const id of Object.values(current)){
   const p=items.get(id);armor+=+p.armor||0;toughness+=+p.toughness||0
  }
  return {armor,toughness}
 }
 function show(){
  const human=kind==='dummy';
  unit.visible=human;host.dataset.target=kind;host.toggleAttribute('data-dressing',editing);
  gear.hidden=!editing;$('.aw-zones').hidden=!human||editing;
  for(const btn of control.querySelectorAll('[data-target]')){
   const id=btn.dataset.target;
   if(slots.includes(id))btn.setAttribute('aria-pressed',String(id===zone));
   if(id==='plate'||id==='dummy')btn.setAttribute('aria-pressed',String(id===kind))
  }
  $('[data-target=fit]').hidden=editing;
  $('[data-target=fit]').textContent=human?'换装':'人偶换装';
  if(editing){
   populate();select.value=[...suits].find(([,s])=>slots.every(k=>s.kit[k]===current[k]))?.[0]||'';
   for(const o of slotInputs)o.value=current[o.dataset.slotKey]||''
  }
  const {armor,toughness}=gearStats();
  host.dataset.armor=String(armor);host.dataset.toughness=String(toughness);
  result.textContent=!human?'命中后显示伤害':loading?'正在穿戴…':'护甲 '+armor+' · 韧性 '+toughness;
  host.dataset.zone=zone;
 }
 // Spore provides a single combined mesh. Preserve each root's descendants when splitting armor slots.
 function sporeLayer([w,h,nodes],slot){
  const out=[],indices=new Map();
  for(const [i,[p,pose,cubes,name]]of nodes.entries()){
   if(p<0){
    const tag=name==='head'?'head':name.endsWith('leg')?(cubes[0]?.[1]>=6?'boots':'legs'):name==='body'&&pose[1]>=10?'legs':'chest';
    if(tag!==slot)continue
   }else if(!indices.has(p))continue;
   indices.set(i,out.length);out.push([p<0?-1:indices.get(p),pose,cubes,name])
  }
  return [w,h,out]
 }
 async function equip(raw,remember=true){
  const kit={},next=resources(),ticket=++seq;
  for(const s of slots)if(items.get(raw?.[s])?.slot===s)kit[s]=raw[s];
  loading=true;host.setAttribute('data-equipping','');result.textContent='正在穿戴…';
  const layers=group(),bundles=new Map(),mats=new Map();
  try{
   for(const id of Object.values(kit)){
    const piece=items.get(id),key=piece.owner;
    if(!bundles.has(key))bundles.set(key,await decode(INDEX['armor/'+key]));
    if(dead||ticket!==seq){next.release();return}
    const d=bundles.get(key),rows=d.variants.find(v=>v[0]===piece.variant)[1],joined=id.startsWith('spore:');
    const [tex,rawShape]=rows[joined?0:piece.layer],matKey=key+'/'+tex;
    if(!mats.has(matKey))mats.set(matKey,baseMaterial(next,await next.texture(d.textures[tex])));
    const shape=joined?sporeLayer(rawShape,piece.slot):rawShape;
    if(!shape[2].length)throw Error('缺少部件 '+id);
    rig(layers,next,mats.get(matKey),shape,()=>false)
   }
   if(dead||seq!==ticket){next.release();return}
   worn?.removeFromParent();clothes?.release();clothes=next;worn=layers;
   base.add(layers);current=kit;loading=false;
   host.dataset.worn=JSON.stringify(current);
   if(remember)try{localStorage.setItem(kitStore,JSON.stringify(kit))}catch{}
   show();refresh('outfit')
  }catch(error){
   next.release();
   if(dead||seq!==ticket)return;
   console.warn('人偶换装',error);loading=false;show();result.textContent='穿戴失败，已保留原装备'
  }finally{if(seq===ticket)host.removeAttribute('data-equipping')}
 }
 function choose(id){
  if(id==='empty'){equip({});return}
  if(slots.includes(id)){zone=id;show();refresh('aim');return}
  if(id==='plate'||id==='dummy'){kind=id;editing=false}
  if(id==='fit'||id==='done'){kind='dummy';editing=id==='fit'&&!editing;angle=.28}
  show();refresh(editing?'preview':kind)
 }
 control.onclick=e=>{const id=e.target.closest('button')?.dataset.target;if(id)choose(id)};
 let restored;try{restored=JSON.parse(localStorage.getItem(kitStore))}catch{}
 show();if(restored&&Object.keys(restored).length)equip(restored,false);
 function pose(first,solo,aspect){
  if(!unit.visible)return;
  const scale=editing?.116:first?.13:Math.min(.115,.088*aspect);
  unit.scale.setScalar(scale);unit.position.set(editing||first?0:-Math.min(4.18,1.68*aspect),editing?-1.86:-2.066,editing?0:first?-2.64:-.9);
  unit.rotation.y=editing?angle:first?0:.22;unit.updateWorldMatrix(true,true)
 }
 function point(){return unit.localToWorld(vec(zone==='boots'||zone==='legs'?1.92:0,heights[zone],0))}
 function identify(result){
  const y=unit.worldToLocal(result.point.clone()).y;
  return y>=24?'head':y>=12?'chest':y>=5?'legs':'boots'
 }
 return {choose,pose,point,parts,identify,gearStats,rotate(dx){angle+=dx},get active(){return kind==='dummy'},get editing(){return editing},
  get zone(){return zone},get loading(){return loading},report(text){result.textContent=text},restore:show,
  dispose(){dead=true;seq++;clothes?.release()}}
}

// Local TaCZ target block and gun-pack flesh hits. The pack limits
// concurrent hit sounds to one, independently of the gunshot pool.
const hitBuffers=new Map();
function stopImpact(host){
 host.impactTicket=(host.impactTicket||0)+1;
 if(host.impactVoice){host.impactVoice.stop();host.impactVoice=null}
}
async function playImpact(host,item,human,index){
 if(!audible||!fieldKit.range||document.hidden)return;
 const {parts,families,target}=fieldKit.range;
 const key=human?families[item.id.split(':')[0]]:'plate'+index%target.length;
 const bytes=human?parts[key]:target[index%target.length];if(!bytes)return;
 const generation=host.soundGeneration,ticket=host.impactTicket=(host.impactTicket||0)+1;
 try{
  unlockShots();if(!shotContext)return;
  if(!hitBuffers.has(key)){
   const data=Uint8Array.fromBase64?Uint8Array.fromBase64(bytes):Uint8Array.from(atob(bytes),c=>c.charCodeAt(0));
   hitBuffers.set(key,shotContext.decodeAudioData(data.buffer))
  }
  const buffer=await hitBuffers.get(key);
  if(ticket!==host.impactTicket||generation!==host.soundGeneration||!host.isConnected||!audible||document.hidden)return;
  host.impactVoice?.stop();
  const src=shotContext.createBufferSource(),gain=shotContext.createGain();
  host.impactVoice=src;src.buffer=buffer;gain.gain.value=human?.36:.26;
  src.connect(gain).connect(shotContext.destination);
  src.onended=()=>{if(host.impactVoice===src)host.impactVoice=null;src.disconnect();gain.disconnect()};
  src.start()
 }catch{hitBuffers.delete(key)}
}
function hitMaterial(res,id,color){
 const map=res.hold(new T.TextureLoader().load(fieldKit.range.particles[id]));
 map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;map.minFilter=T.NearestFilter;
 return res.hold(new T.SpriteMaterial({map,color,transparent:true,alphaTest:.08,depthWrite:false}))
}
function armorDamage(amount,armor){
 const a=Math.max(10,amount/2);
 return amount*(a/(a+armor))
}
function directHit(stats,db,armor,head){
 const ratio=clamp(stats.armorIgnore??0),pellets=Math.max(1,db.bulletAmount||1);
 const raw=Math.max(0,stats.damage)*(head?Math.max(0,stats.headshot??1):1);
 const perProjectile=raw*(1-ratio)/pellets;
 return raw*ratio+pellets*armorDamage(perProjectile,armor)
}
// Raycast the actual target faces. Decals use the plate's local coordinates.
function rangeFeedback(host,scene,res,plates,cam,dummy,item,selected){
 const db=window.WZ_GUNSMITH.guns[item.id];
 const spec=loadout=>window.WZ_GUNSMITH_UI.previewStats(item.id,loadout);
 let stats=spec(selected);
 function damage(zone){
  const armor=zone?dummy.gearStats().armor:0;
  // The pack applies its armor formula to each non-piercing
  // projectile, then adds the bypass portion. Round only the displayed sum.
  return +directHit(stats,db,armor,zone==='head').toFixed(2)
 }
 const box=res.hold(new T.BoxGeometry()),ink=res.hold(new T.MeshBasicMaterial({color:0x21140e}));
 const glow=hitMaterial(res,'generic_3',0xffda82),hearts=hitMaterial(res,'damage',0xffffff);
 const holes=[],particles=[],faces=plates.map(p=>p.children[1]),ray=new T.Raycaster(),aim=new T.Vector2();
 const line=res.hold(new T.BufferGeometry().setFromPoints([vec(),vec()]));
 const tracer=new T.Line(line,res.hold(new T.LineBasicMaterial({color:0xffc577,transparent:true})));
 tracer.frustumCulled=false;tracer.visible=false;scene.add(tracer);
 for(let i=0;i<18;i++){
  const obj=draw(scene,box,ink);obj.visible=false;holes.push(obj);
  if(i<9){const p=new T.Sprite(glow);scene.add(p);p.visible=false;particles.push(p)}
 }
 const stage=host.querySelector('.aw-stage'),readout=document.createElement('div'),mark=document.createElement('div');
 readout.className='aw-hit';mark.className='aw-mark';stage.append(readout,mark);
 const floats=Array.from({length:16},()=>{
  const el=document.createElement('strong');el.className='aw-float';el.setAttribute('aria-hidden','true');
  stage.append(el);return el
 });
 const clip=vec(),offsets=[1,-1,1,-1],projection=new T.PerspectiveCamera();
 let floatId=0;
 function number(value,zone,bull,ads,dx,dy,power){
  let view=cam;
  if(ads){
   view=projection;view.copy(cam,false);view.rotation.set(.026+dy,dx,0,'YXZ');view.zoom=power;view.updateProjectionMatrix()
  }
  view.updateMatrixWorld(true);clip.copy(at).project(view);
  const el=floats[floatId++%floats.length],side=clip.x>.56?-1:clip.x<-.56?1:offsets[(floatId-1)%4];
  el.className='aw-float'+(zone==='head'&&stats.headshot>1?' critical':bull?' bull':'');
  el.textContent=String(value);
  el.style.left='clamp(31px, '+(50+clip.x*50)+'%, calc(100% - 31px))';
  el.style.top='clamp(57px, '+(50-clip.y*50)+'%, calc(100% - 44px))';
  const px=(n)=>'translate(calc(-50% + '+side*n+'px), -50%)';
  const x=19+((floatId-1)%4>=2?15:2);
  const rise=matchMedia('(prefers-reduced-motion: reduce)').matches?16:49;
  el.getAnimations().forEach(a=>a.cancel());
  el.animate([{opacity:1,transform:px(8)+' scale(.76)'},{offset:.16,opacity:1,transform:px(16)+' translateY(-10px) scale(1.19)'},
   {offset:.64,opacity:1,transform:px(x)+' translateY(-'+rise*.74+'px)'},{opacity:0,transform:px(x+6)+' translateY(-'+rise+'px)'}],{duration:820,easing:'ease-out'});
 }
 const at=vec(),source=vec(),project=vec(),center=vec();
 let cursor=0,age=2,last,streak=0,count=0;
 function hit(first,ads,dx,dy,G,power){
  let result;
  G.muzzle?G.muzzle.getWorldPosition(source):source.copy(G.anchor.localToWorld(vec(0,1,G.front)));
  if(first){
   if(ads){
    ray.ray.origin.copy(cam.position);
    ray.ray.direction.set(0,0,-1).applyEuler(new T.Euler(.026+dy,dx,0,'YXZ'))
   }else{
    cam.updateMatrixWorld(true);ray.setFromCamera(aim.set(0,.32),cam)
   }
   scene.updateMatrixWorld(true);
   result=ray.intersectObjects(dummy.active?dummy.parts:faces,false)[0]
  }else if(dummy.active){
   const target=dummy.point();
   ray.ray.set(cam.position,target.sub(cam.position).normalize());
   result=ray.intersectObjects(dummy.parts,false)[0]
  }else{
   const plate=source.x<0?plates[0]:plates[3];
   const face=plate.children[1];face.updateWorldMatrix(true,false);
   const q=count*2.39996,r=.08+.17*Math.abs(Math.sin(count*1.4));
   result={object:face,point:face.localToWorld(vec(r*Math.cos(q),r*Math.sin(q),.5))}
  }
  age=0;count++;last=result?.object.parent;
  delete host.dataset.damage;delete host.dataset.hitZone;
  if(!last){
   ray.ray.at(13.3,at);readout.textContent='脱靶';streak=0;host.dataset.hit='miss';dummy.report('脱靶')
  }else if(dummy.active){
   at.copy(result.point);
   const zone=dummy.identify(result),value=damage(zone);
   host.dataset.hit='dummy';host.dataset.hitZone=zone;host.dataset.damage=value;
   const label=zone==='head'&&stats.headshot>1?'爆头':rangeZones[zone];
   streak++;readout.textContent=label+(streak>1?' × '+streak:'');
   dummy.report(label+'  '+value+' 伤害');number(value,zone,false,ads,dx,dy,power)
  }else{
   at.copy(result.point);const local=result.object.worldToLocal(center.copy(at));
   const bull=Math.max(Math.abs(local.x),Math.abs(local.y))<.11;
   const hole=holes[cursor++%holes.length];result.object.add(hole);
   hole.visible=true;hole.scale.set(.029,.029,.084);hole.position.set(local.x,local.y,.522);
   const value=damage(null);host.dataset.damage=value;number(value,null,bull,ads,dx,dy,power);
   dummy.report((bull?'靶心':'命中')+'  '+value+' 伤害');
   streak++;host.dataset.hit=bull?'center':'target';
   readout.textContent=(bull?'靶心':'命中')+(streak>1?'  × '+streak:'')
  }
  if(last)playImpact(host,item,dummy.active,count-1);
  readout.hidden=false;mark.classList.toggle('confirmed',!!last);
  line.attributes.position.setXYZ(0,...source.toArray()).setXYZ(1,...at.toArray());line.attributes.position.needsUpdate=true;
  tracer.visible=!ads&&!first
 }
 function update(dt,first,ads){
  age+=dt;
  mark.hidden=!first||(ads&&age>.16);
  mark.style.top=ads?'50%':'34%';
  if(age>=.16)mark.classList.remove('confirmed');
  readout.hidden=age>.73;
  if(age>1.2)streak=0;
  if(age>.07)tracer.visible=false;
  tracer.material.opacity=.9*(1-clamp(age/.07));
  for(let i=0;i<particles.length;i++){
   const p=particles[i],human=dummy.active;
   p.visible=age<(human?.44:.205)&&!!last&&(!human||i<Math.min(6,Math.floor(+host.dataset.damage/2))&&+host.dataset.damage>2);
   if(!p.visible)continue;
   p.material=human?hearts:glow;
   if(human){
    const t=age/.44,scale=first?1:.66;
    p.position.copy(at);p.position.x+=Math.sin(i*2.4)*(.17+.37*t)*scale;
    p.position.y+=(.14+t*(.91+.21*(i%3))-.39*t*t)*scale;p.position.z+=.23+.19*t;
    p.scale.setScalar((.14+.036*(i%2))*(1-t*t)*scale);continue
   }
   const theta=i*2.4,r=age*(.83+i%4*.52);
   p.position.copy(at);p.position.x+=Math.cos(theta)*r;p.position.y+=Math.sin(theta)*r-age*age*3;p.position.z+=.045+age;
   p.scale.setScalar((.086+.024*(i%2))*(1-age/.205))
  }
 }
 function clear(){
  stopImpact(host);for(const p of particles)p.visible=false;
  for(const h of holes)h.visible=false;
  for(const el of floats)el.getAnimations().forEach(a=>a.cancel());
  age=2;streak=0;last=null;delete host.dataset.hit;delete host.dataset.damage;delete host.dataset.hitZone;
  tracer.visible=false;readout.hidden=true
 }
 return {hit,update,clear,configure(build){stats=spec(build);clear();dummy.restore()},deflection:plate=>plate===last&&age<.38?.24*Math.sin(PI*age/.38):0}
}

// Keep labels in two uncluttered lanes. Only the leaders follow the live rig during a drag.
function smithMarkers(host,canvas,cam){
 const mounts=window.WZ_GUNSMITH.guns[host.dataset.key]?.allow||[];
 if(!mounts.length)return;
 const stage=canvas.parentElement,pane=document.createElement('div'),toggle=document.createElement('button');
 pane.className='gs-points';pane.innerHTML='<svg aria-hidden="true"></svg>';
 toggle.className='gs-ink-switch';toggle.textContent='标注 · 开';toggle.type='button';
 const macro=document.createElement('button');macro.type='button';macro.className='gs-macro';
 macro.dataset.tool='macro';
 function magnify(active){
  macro.setAttribute('aria-pressed',String(active));host.dataset.macro=String(active);
  macro.textContent=active?'返回整枪':'局部特写';pane.classList.toggle('inspecting',active)
 }
 magnify(false);toggle.setAttribute('aria-pressed','true');stage.append(pane,toggle,macro);
 const svg=pane.firstElementChild,labels={scope:'瞄具',muzzle:'枪口',stock:host.dataset.key==='bf1:sw_model3'?'副手':'枪托',laser:'激光',grip:'握把',extended_mag:'弹匣'};
 let active=true,visible=true,need=true,boxW=0,boxH=0,slot='';
 function highlight(id){
  slot=id;
  for(const m of points){
   m.btn.setAttribute('aria-pressed',String(m.id===slot));
   m.g.classList.toggle('chosen',m.id===slot);
   if(m.id===slot)svg.append(m.g)
  }
 }
 const points=mounts.map(id=>{
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');
  g.dataset.socket=id;g.innerHTML='<path/><path/><circle r="5.2"/><circle r="2.35"/>';svg.append(g);
  const btn=document.createElement('button');btn.type='button';btn.className='gs-socket';
  btn.dataset.gsAction='slot';btn.dataset.slot=id;
  btn.innerHTML='<i></i>'+labels[id];
  btn.onpointerenter=()=>g.classList.add('hover');btn.onpointerleave=()=>g.classList.remove('hover');
  pane.append(btn);
  return {id,g,btn,v:vec(),top:['scope','laser','muzzle'].includes(id)}
 });
 function setup(G){
  const user=JSON.parse(host.dataset.build||'{}');
  for(const m of points){
   const id=m.id,part=window.WZ_GUNSMITH.attachments[G.selected[id]];
   m.anchor=[...G.attached].some(([o,s])=>s===id&&!o.visible)?null:G.pins[id];
   m.btn.hidden=!m.anchor;m.g.style.display=m.anchor?'':'none';
   m.btn.classList.toggle('filled',!!user[id]);m.g.classList.toggle('filled',!!user[id]);
   m.btn.title=labels[id]+' · '+(part?.name||'原厂配置')+(G.approx.has(id)?'（示意位置）':'');
   m.btn.setAttribute('aria-label',m.btn.title)
  }
  highlight(host.dataset.slotFocus||mounts[0]);need=true
 }
 function arrange(){
  const small=boxW<480;
  const safe=small?35:47,lo=small||boxH<280?62:72,hi=boxH-(small||boxH<280?58:69);
  for(const top of [true,false]){
   const row=points.filter(m=>m.anchor&&m.top===top).sort((a,b)=>a.x-b.x);
   row.forEach((m,i)=>{
    const edge=Math.min(boxW*.28,Math.max(safe,boxW*.135));
    m.left=Math.round(row.length===1?clamp(m.x,edge,boxW-edge):edge+(boxW-edge*2)*i/(row.length-1));
    m.yEnd=top?lo:hi;
    m.btn.style.left=m.left+'px';m.btn.style.top=m.yEnd+'px';
    m.a=null
   })
  }
  need=false
 }
 function render(solo,dragging){
  visible=solo;toggle.hidden=!solo||!points.some(m=>m.anchor);
  macro.hidden=!solo||!points.some(m=>m.id===slot&&m.anchor);pane.hidden=!solo||!active;
  if(!solo||!active)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  if(boxW!==w||boxH!==h){boxW=w;boxH=h;need=true}
  for(const m of points){
   if(!m.anchor)continue;
   m.v.setFromMatrixPosition(m.anchor.matrixWorld).project(cam);
   m.x=(1+m.v.x)*w/2;m.y=(1-m.v.y)*h/2
  }
  if(need)arrange();
  for(const m of points){
   if(!m.anchor)continue;
   const x=Math.round(m.x*2)/2,y=Math.round(m.y*2)/2;
   if(m.a===x&&m.b===y)continue;
   m.a=x;m.b=y;
   const on=m.v.z>=-1&&m.v.z<=1&&x>=0&&x<=w&&y>=0&&y<=h;
   m.g.style.display=on?'':'none';m.btn.classList.toggle('edge',!on);
   if(!on)continue;
   const [shadow,line,ring,dot]=m.g.children;
   const mid=Math.round(m.yEnd+(y-m.yEnd)*.36);
   const d='M'+x+' '+y+' L'+m.left+' '+mid+' V'+m.yEnd;
   shadow.setAttribute('d',d);line.setAttribute('d',d);
   for(const c of [ring,dot]){c.setAttribute('cx',x);c.setAttribute('cy',y)}
  }
 }
 toggle.onclick=()=>{
  active=!active;toggle.setAttribute('aria-pressed',String(active));toggle.textContent='标注 · '+(active?'开':'关');
  pane.hidden=!active||!visible;if(active){need=true;render(visible,false)}
 };
 return {setup,highlight,render,magnify,sort(){need=true}}
}

let preferredView='third',gunView='solo';
const benchAngles=new Map(),dualRules={"guns":["bf1:handgun","bf1:kolibri","bf1:obrez","bf1:smg0818","bf1:sw_model3","bf1:syringe","bf1:vp1915","bf1:welrod","bf1:zk383","gz:1st_vector45acp","gz:aug_9mm","gz:enhanced_pp19","gz:mp5a2","gz:mp5st","gz:navy_mp5n","gz:patriots","gz:pp19","gz:pp19_01","gz:t5smg","gz:tactical_pp19_01","rebel:92g","rebel:csg19b","rebel:hsp","rebel:lpm2020","rebel:lss","suffuse:ar57","suffuse:gepardpdw","suffuse:lifecard","suffuse:mas38","suffuse:np762","suffuse:pp19","suffuse:python","suffuse:tec9","suffuse:trapper50cal","suffuse:tt33","suffuse:tti2011","suffuse:ump45","suffuse:usp45","suffuse:usp45_black","suffuse:viper2011","suffuse:webley1913","tacz:b93r","tacz:cz75","tacz:deagle","tacz:deagle_golden","tacz:glock_17","tacz:hk_mk23","tacz:hk_mp5a5","tacz:lonetrail","tacz:m1911","tacz:m9a4","tacz:p320","tacz:p90","tacz:rhino357","tacz:taurus500","tacz:taurus943","tacz:timeless50","tacz:ump45","tacz:uzi","tacz:vector45","tacz:hk_mp7a1","tacz:tec_9"],"melee":["apocalypsenow:ballpeen_hammer","apocalypsenow:black_cleaver","apocalypsenow:blue_boxing_gloves","apocalypsenow:bowie_machete","apocalypsenow:brass_knuckles","apocalypsenow:bread_knife","apocalypsenow:butterfly_knife","apocalypsenow:chefs_knife","apocalypsenow:cleaver","apocalypsenow:club","apocalypsenow:club_with_saw","apocalypsenow:combat_knife","apocalypsenow:combat_survival_knife","apocalypsenow:crowbar","apocalypsenow:cutter_knife","apocalypsenow:dagger","apocalypsenow:electric_baton","apocalypsenow:electrical_tactical_mace","apocalypsenow:english_punch_knife","apocalypsenow:expedition_knife","apocalypsenow:fire_module_machete","apocalypsenow:hammer","apocalypsenow:hawkbill_machete","apocalypsenow:heavy_machete","apocalypsenow:hunting_knife","apocalypsenow:improvised_hammer","apocalypsenow:kitchen_knife","apocalypsenow:knife","apocalypsenow:kukri_machete","apocalypsenow:long_knife","apocalypsenow:mace","apocalypsenow:machete","apocalypsenow:meat_hammer","apocalypsenow:military_knife","apocalypsenow:mk_knife","apocalypsenow:nailed_club","apocalypsenow:night_stick","apocalypsenow:pipe","apocalypsenow:pipe_wrench","apocalypsenow:premium_hammer","apocalypsenow:red_boxing_gloves","apocalypsenow:red_crowbar","apocalypsenow:reinforced_blue_boxing_gloves","apocalypsenow:reinforced_red_boxing_gloves","apocalypsenow:rolling_pin","apocalypsenow:rubber_hammer","apocalypsenow:scalpel","apocalypsenow:scissors","apocalypsenow:scissorst","apocalypsenow:serrated_machete","apocalypsenow:shiv","apocalypsenow:stilettoknife","apocalypsenow:stun_baton","apocalypsenow:switch_knife","apocalypsenow:tactical_knife","apocalypsenow:tactical_machete","apocalypsenow:tactical_saber","apocalypsenow:tactical_sword","apocalypsenow:taiga_1_survival_machete","apocalypsenow:tatical_mace","create_sa:brass_sword","create_sa:copper_sword","create_sa:rose_quartz_sword","create_sa:zinc_sword","farmersdelight:skillet","immersiveengineering:sword_steel","item_scrapper:scrapping_hammer","minecraft:diamond_sword","minecraft:iron_sword","minecraft:netherite_sword","minecraft:stone_sword","minecraft:wooden_sword","spore:cleaver","spore:knife","spore:mace","spore:maul","spore:saber"],"recoil":2.5,"speed":1.2,"offset":{"leftGunXOffset":-0.58,"rightGunXOffset":0.28}};
function heldStage(host,canvas,type,item){
 const gun=type==='guns',melee=!gun,bench=host.hasAttribute('data-build');
 let fired=false,sight,aimX=0,aimY=0,triggerState,center,dims,dummy,locked=true;
 function rangeChange(reason){
  if(dead)return;
  triggerState?.cancel();pairCancel();fired=false;mode='';age=Infinity;
  room?.range?.clear();
  if(reason!=='outfit'){
   locked=true;aimX=aimY=0;
   if(inspect)magnify(false);
   if(reason==='plate'&&first){rotation=1.18;tilt=.235}
  }
  dirty=true;wake()
 }
 if(bench&&!benchAngles.has(item.id))gunView='solo';
 let solo=gun&&gunView==='solo';
 const res=resources(),scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.048,48);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power',alpha:false,stencil:gun});

 const markers=bench?smithMarkers(host,canvas,cam):null;
 const focus=vec(),offset=vec();
 let inspect=false,pan=false,detailZoom=1;
 function magnify(active){
  inspect=!!active;
  markers?.magnify(inspect);dirty=true;wake()
 }
 let gunAssets=gun?resources():null,gunMaps,revision=0;
 const orbit=group(scene),root=group(orbit),live=new T.PointLight(0xffb768,0,4);scene.add(live);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const trail=melee?motionRibbon(res,scene):null;
 let A,G,M,d,r,room,flash,selected,first=(gun?gunView:preferredView)==='first';
 let paused=reduced,ready=false,dead=false,visible=true,dirty=true,frame=0,last=0,time=0,age=Infinity,duration=1;
 let drag=null,dist,baseZoom,points=new Map(),rotation,tilt,zoom,auto,mode='',swing,combo=0;
  // Independent shot timers, and a second instance of the same equipped item.
 const eligible=!bench&&(gun?dualRules.guns.includes(item.id):dualRules.melee.includes(item.iconItem));
 let pair=false,secondary,mirror,leftTrigger,leftFlash,offAge=Infinity,offMode='',offFired=false,offTurn=false,pairedBuild;
 function syncHands(){
  if(!eligible)return;
  const b=host.ctl('dual');
  b.setAttribute('aria-pressed',String(pair));b.textContent=pair?'取消双持':'双持';
  host.dataset.paired=String(pair);
  if(mirror)mirror.visible=pair;
  if(leftFlash)leftFlash.visible=false;
  if(gun){
   host.ctl('offhand').hidden=!pair;
   host.querySelector('.aw-dual-note').hidden=!pair;
   host.ctl('action').querySelector('b').textContent=pair?'右手':host.ctl('selector')?(host.dataset.fire==='auto'?'按住试射':'试射'):otherActions[item.id]
  }
 }
 function offShot(){
  if(!pair||dummy?.editing||dummy?.active&&dummy.loading||mode==='reload')return;
  if(paused)setPause(false);
  if(sight?.active)sight.set(false);
  offAge=0;offMode='fire';offFired=true;host.play('fire');dirty=true;wake()
 }
 function preparePair(images,skin,config){
  if(!eligible)return;
  const row=document.createElement('div');row.className='aw-pair';
  row.innerHTML=button('dual','同款双持','双持')+(gun?button('offhand','左手试射','左手')+'<span class="aw-dual-note">左键左手 · 右键右手</span>':'<span>双持时左右交替挥击</span>');
  host.querySelector('.aw-bar').before(row);
  if(gun&&triggerState)leftTrigger=trigger(host,item,offShot,true);
  pairedBuild=()=>{
   mirror=group();
   if(gun){
    secondary=gunModel(mirror,gunAssets,d,images,config,item);
    if(flash){leftFlash=flash.clone();leftFlash.material=res.hold(flash.material.clone());scene.add(leftFlash)}
   }else{
    secondary=handWeapon(mirror,res,d,images);
   }
   if(gun)mirror.scale.x=-1;root.add(mirror)
  };
  syncHands()
 }
 function pairedPose(t,f){
  mirror.visible=true;
  if(melee)return meleePose(root,A,M,d,swing,mode,f,t,first,secondary,offTurn);
  const focused=first&&sight?.active;
  if(focused){
   mirror.visible=false;
   return gunPose(root,A,G,r,d,item,mode,age,f,t,first)
  }
  mirror.visible=true;A.stance(t);if(!first)A.seated();
  A.left.visible=true;A.right.visible=true;
  const tool=(g,side,arm,m,sec,q)=>{
   const recoil=m==='fire'?sin(PI*clamp(sec/.21))*dualRules.recoil:0;
   const load=m==='reload'?sin(PI*q):0;
   const outward=side>0?-dualRules.offset.leftGunXOffset:dualRules.offset.rightGunXOffset;
   const x=first?3.87+outward*1.7:5.86;
   const lateral=Math.max(x,Math.min(6.7,Math.max(0,g.back-8)*.74));
   g.anchor.position.set(-lateral-.6*load,21.25+.1*sin(1.85*t+side)+.27*recoil-load,10.1-.5*recoil+.37*load);
   g.anchor.rotation.set(-.018-.052*recoil+.25*load,.046-.14*load,.06+.17*load,'YXZ');
   g.update(m,sec,t);
   g.anchor.updateWorldMatrix(true,true);
   const hand=g.handOnly?root.worldToLocal(g.anchor.getWorldPosition(vec())):root.worldToLocal(g.hands(m,q)[0]);
   hand.y-=first?1.34:2.16;
   let shoulder=first?vec(side*6.1,15.6,-.7):A.shoulder(side);
   const delta=hand.clone().sub(shoulder).setLength(9.61);
   if(first)shoulder=hand.clone().sub(delta);
   else{
    const shift=delta.add(shoulder).sub(hand);
    g.anchor.position.add(vec(-side*shift.x,shift.y,shift.z+.38));hand.add(shift)
   }
   A.point(arm,hand,shoulder);
   return recoil
  };
  if(offAge>=secondary.fireTime)offMode='';
  const a=tool(G,-1,A.right,mode,age,f),b=mode==='reload'?tool(secondary,1,A.left,mode,age,f):tool(secondary,1,A.left,offMode,offAge,clamp(offAge/secondary.fireTime));
  A.elbows.fit(first);
  return Math.max(a,b)
 }
 const dualPointer=new Map();
 function pairCancel(){
  dualPointer.clear();leftTrigger?.cancel();offMode='';offAge=Infinity;offFired=false;if(gun)offTurn=false;
  if(leftFlash)leftFlash.visible=false
 }
 function pairInput(e){
  if(!pair||!gun||e.pointerType!=='mouse'||(e.button!==0&&e.button!==2)||sight?.active||e.shiftKey)return false;
  const handle=e.button===2?triggerState:leftTrigger;
  if(handle){canvas.setPointerCapture(e.pointerId);dualPointer.set(e.pointerId,handle);handle.press()}
  else if(e.button===2)host.view.command('action');else offShot();
  return true
 }
 function pairCommand(k){
  if(!eligible)return;
  if(k==='dual'||k==='solo'&&pair){
   pair=k==='dual'&&!pair;
   if(pair&&!mirror)pairedBuild();
   if(pair&&solo){solo=false;first=false;gunView='third';host.camera(false,false)}
   triggerState?.cancel();pairCancel();reset();syncHands();host.silence()
  }
  if(!pair)return;
  if(k==='offhand'&&!leftTrigger)offShot();
  if(k==='offhand'&&leftTrigger){leftTrigger.press();leftTrigger.release()}
  if(k==='selector')leftTrigger?.change();
  if(['pause','home','reload','aim','first','third'].includes(k))pairCancel()
 }

 let pressId=null,queued=false,cooldown=0,resetAt=0,impact=Infinity;
 const fightEvents=new AbortController();
 function stopMelee(){pressId=null;queued=false}
 function bindCombat(){
  if(!d.swings?.length)return;
  host.dataset.combat='true';
  const act=host.ctl('action'),opt={signal:fightEvents.signal};
  act.style.touchAction='none';
  act.title='点按挥击，按住连续出招';act.setAttribute('aria-label',act.title);
  act.querySelector('b').textContent='按住连击';
  act.addEventListener('pointerdown',e=>{
   if(e.button!==0||pressId!==null||act.disabled)return;
   pressId=e.pointerId;act.setPointerCapture(pressId);startMelee()
  },opt);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])act.addEventListener(event,e=>{
   if(pressId===e.pointerId){pressId=null;if(event==='pointercancel')queued=false}
  },opt);
  window.addEventListener('blur',stopMelee,opt)
 }
 function startMelee(skip=0){
  if(paused)setPause(false);
  if(age<cooldown){queued=true;return}
  if(age>resetAt)combo=0;
  offTurn=pair&&combo%2===1;
  const list=(d.swings||[]).filter(s=>!s.when?.length||s.when.every(c=>c==='MAIN_HAND_ONLY'?!offTurn:c==='DUAL_WIELDING_SAME_CATEGORY'?pair:false));
  const index=Math.floor(combo/(pair?2:1))%Math.max(1,list.length),hit=list[index];
  const [mult,cap,reset]=d.timing||[.5,2,3];
  const len=Math.max(cap,20/((+item.speedValue||1.45)*(pair?dualRules.speed:1)));
  const ratio=(hit?.up||.5)*mult;
  const span=hit?1+hit.stop/hit.end-(ratio/mult+(1-ratio)**2):1;
  swing=hit?{...hit,previous:mode?A.lastPose:null,span,ratio,mult}:null;
  cooldown=d.guard?1.1:Math.round(len)/20;
  resetAt=Math.round(len*reset)/20;
  duration=hit?len*span/20:cooldown;
  impact=hit?Math.max(1,Math.round(len*ratio))/20:0;
  combo++;queued=false;age=skip;mode='fire';dirty=true;
  host.dataset.lastHand=offTurn?'left':'right';
  host.dataset.attack=hit?.name||(d.guard?'block':'swing');
  host.dataset.combo=index+1;host.dataset.attackCount=1+(+host.dataset.attackCount||0);
  trail(M.handle,M.host,1,0);wake()
 }
 function combatTick(){
  if(age>=impact&&impact!==Infinity){
   impact=Infinity;host.play('fire');
   if(host.audio){host.audio.preservesPitch=false;host.audio.playbackRate=clamp(swing?.pitch||1,.5,2)}
  }
  if(age>=cooldown&&(pressId!==null||queued))startMelee(Math.min(age-cooldown,.099))
 }
 function reset(){
  stopMelee();offTurn=false;impact=Infinity;swing=null;
  locked=true;aimX=aimY=0;sight?.set(false,0);
  rotation=solo?(item.id==='rebel:bq01'?-.38:item.id==='bf1:handgun'?-1.03:bench||selected?.laser?1.25:-1.31):gun?1.18:1.19;tilt=solo?.12:.235;zoom=1;auto=1;age=Infinity;mode='';combo=0;dirty=true;wake()
 }
 function resize(){
  if(dead)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  renderer.setPixelRatio(Math.min(devicePixelRatio,w<650?1.65:1.35,Math.sqrt(990000/(w*h))));
  renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  dirty=true;wake()
 }
 function wake(){if(!frame&&ready&&visible&&!document.hidden&&!dead)frame=requestAnimationFrame(tick)}
 function stop(){stopMelee();triggerState?.cancel();leftTrigger?.cancel();cancelAnimationFrame(frame);frame=0;last=0}
 function setPause(flag){paused=flag;dirty=true;host.paused(flag);wake()}
 function shoot(){
  if(dummy?.editing||dummy?.active&&dummy.loading)return;
  if(paused)setPause(false);
  age=0;mode='fire';fired=true;duration=G.fireTime;host.play('fire');dirty=true;wake()
 }
 function displayOnly(t,effect,kick,dt){
  // Use the original turntable framing, with the same animated model and accessories.
  const {x,y,z}=dims;
  let scale=Math.min(3.92*cam.aspect/(z+.25*x),2.9/(y+.169*z),6.55/Math.max(z,x));
  if(x>z)scale=Math.min(scale,cam.aspect*3.36/x);
  if(markers)scale=Math.min(3.87*cam.aspect/(z+.25*x), (cam.aspect>1.6?2.92:2.54)/(y+.21*z),6.65/Math.max(z,x),scale*1.28);
  if(mode==='reload')scale*=1-effect*.28;
  G.anchor.position.set(0,0,0);G.anchor.rotation.set(0,0,0);
  G.update(mode,age,t);
  A.body.visible=false;for(const piece of A.elbows.pieces)piece.visible=false;
  if(G.tank)G.tank.visible=false;
  root.position.copy(center).negate();
  if(G.handOnly){
   // BF1's finger gun consists entirely of player arms, with no receiver mesh.
   A.body.visible=true;A.stance(t);A.show(true);
   gunPose(root,A,G,r,d,item,mode,age,clamp(age/duration),t,false);
   root.position.set(2.2,-21.5,-7);scale=Math.min(.235,.26*cam.aspect)
  }
  orbit.scale.setScalar(scale);
  const benchYaw=dummy?.active&&bench&&!inspect?rotation-2.5:rotation;
  orbit.rotation.set(tilt-kick*.075,benchYaw+auto*.135*sin(t*.61),item.id==='rebel:bq01'?-.04:-.177,'YXZ');
  orbit.position.set(kick*.115,.06+sin(t*1.49)*.045+kick*.052,0);
  cam.position.set(0,.26,8);cam.lookAt(0,0,0);cam.fov=35;cam.zoom=zoom;
  if(markers){
   const id=host.dataset.slotFocus,ref=G.closeups[id]||G.pins[id];
   const target=inspect&&ref;
   if(target)ref.getWorldPosition(focus);else focus.set(0,0,0);
   const mag=target?Math.min(2.65,3.5/zoom):1;
   const weight=reduced?1:1-Math.exp(-Math.max(dt,.012)*13);
   offset.lerp(focus,weight);detailZoom+=(mag-detailZoom)*weight;
   pan=offset.distanceToSquared(focus)>1e-5||Math.abs(mag-detailZoom)>.001;
   if(!pan){offset.copy(focus);detailZoom=mag}
   orbit.position.sub(offset);cam.zoom*=detailZoom
  }
 }
 function render(dt=0){
  const t=time,f=clamp(age/duration);
  const human=dummy?.active,editing=dummy?.editing;
  if(dummy){
   dummy.pose(first,solo,cam.aspect);
   orbit.visible=!editing;
   if(editing){
    room(t,0,true);for(const plate of room.plates)plate.visible=false;
    room.range.update(1,false,false);if(flash)flash.visible=false;live.intensity=0;
    cam.position.set(0,.06,8);cam.lookAt(0,.06,0);cam.fov=35;cam.zoom=1;cam.updateProjectionMatrix();
    sight.render(false,0,0,0);return
   }
  }
  if(f>=1)mode='';
  const effect=mode?sin(f*PI):0;
  A.body.visible=!solo;
  if(!solo){A.stance(t);A.show(first)}
  const kick=pair?pairedPose(t,f):solo?(mode==='fire'?sin(PI*clamp(age/.16)):0):gun?gunPose(root,A,G,r,d,item,mode,age,f,t,first):meleePose(root,A,M,d,swing,mode,f,t,first);
  const loading=mode==='reload';
  if(solo)displayOnly(t,effect,kick,dt);
  else if(first){
   // Put the camera at the eye, looking along the barrel. Never draw the face or torso.
   const eye=gun?vec(-3.26+clamp(d.eye[0],1.6,4.1)*.78,21.75+clamp((d.eye[1]-d.grip[1])*.86,4.15,7),8.35-clamp((d.eye[2]-d.grip[2])*.94,8.2,14.8)):vec(.18,26.55,-3.15);
   if(pair&&gun&&!sight?.active)eye.set(0,25.85,-5.3);
   else if(gun&&G.handOnly)eye.set(-1.54,25.3,-1.75);
   if(gun&&selected.scope){eye.y+=.95;eye.z-=1}
   if(loading){
    // Give long receivers space to rotate without crossing the near plane.
    const retreat=/:(hm50b|mta|qlu11|m95|trapper50cal|pkp|mg0815|mg42|aw50)$/.test(item.id)?11.85:3.5;
    eye.y+=effect*.28;eye.z-=effect*retreat;
    if(item.id==='rebel:t70th'){eye.z+=effect*3.8;eye.y+=effect*3.3}
   }
   orbit.position.set(0,0,7.86);orbit.rotation.set(0,PI,0);orbit.scale.setScalar(.155);
   root.position.copy(eye).negate();
   cam.position.set(0,0,8);cam.fov=pair?(cam.aspect<1?77:65):gun?56:70;
   cam.rotation.set((gun?-.174:-.11)-effect*(loading?.102:.012)+kick*.018+tilt*.14,clamp((rotation-(gun?1.18:1.19))*.17,-.38,.38),0,'YXZ');
   cam.zoom=zoom
  }else{
   const reach=gun?8.35+G.front:18,rear=gun?Math.max(5.3,G.back-8.35):6;
   const s=melee?Math.min(.098,cam.aspect*.113):Math.min(3.53/32,cam.aspect*(human?2.81:4.24)/(reach+rear+3.4));
   orbit.scale.setScalar(s);
   const yaw=rotation-(human?2.36:0)+(human?1:-1)*(pair?.62:.31)+(gun?auto*.113*sin(t*.68):0);
   orbit.rotation.set(tilt,yaw,0,'XYZ');
   root.position.set(0,-16,-(gun?(reach-rear)*.455:3.45));
   orbit.position.set(0,0,0);
   orbit.position.y=-1.78-root.localToWorld(vec()).y;
   // The backdrop is fixed. Only the subject turns when the model is dragged.
   cam.position.set(0,.16,8);
   cam.rotation.set(-.016,0,0);cam.fov=35;
   cam.zoom=melee?zoom:zoom*(1+.093*effect+(loading?.026:0)*effect)
  }
  if(human&&!first&&!inspect){
   // Reserve the left bay for the dummy even on a tall phone screen.
   orbit.position.x+=Math.min(1.54,cam.aspect*(solo?.78:.91));
   const fit=solo?Math.min(1,.63+.16*Math.max(0,cam.aspect-1)):1;
   orbit.scale.multiplyScalar(fit*Math.min(cam.zoom,1.23));
   cam.zoom=1
  }
  cam.updateProjectionMatrix();root.updateWorldMatrix(true,true);
  live.intensity=0;
  if(flash){
   const hot=mode==='fire'&&age<.118;
   flash.visible=hot;
   if(hot){
    if(G.muzzle)G.muzzle.getWorldPosition(flash.position);
    else flash.position.copy(G.anchor.localToWorld(vec(0,1,G.front)));
    flash.scale.setScalar((first?.94:.61)*(1-ease(age/.123)));
    flash.material.rotation=age*18;live.position.copy(flash.position);live.intensity=5*(1-ease(age/.118))
   }
  }
  if(leftFlash){
   leftFlash.visible=pair&&mirror.visible&&offMode==='fire'&&offAge<.118;
   if(leftFlash.visible){
    if(secondary.muzzle)secondary.muzzle.getWorldPosition(leftFlash.position);
    else leftFlash.position.copy(secondary.anchor.localToWorld(vec(0,1,secondary.front)));
    leftFlash.scale.setScalar((first?.94:.61)*(1-ease(offAge/.123)));
    leftFlash.material.rotation=offAge*18;live.position.copy(leftFlash.position);live.intensity=5*(1-ease(offAge/.27))
   }
  }
  if(melee){
   const activeWeapon=pair&&offTurn?secondary:M;
   if(!d.guard&&!d.isFist)trail(activeWeapon.handle,activeWeapon.host,swing?f*1.7:f,age);
   M.handle.getWorldPosition(live.position);live.position.y+=.53;live.intensity=1.05*kick
  }
  room(t,gun?kick:0,first||solo,solo?vec():root.localToWorld(vec()));
  if(dummy){
   for(const [i,plate] of room.plates.entries())plate.visible=!human&&(i!==6||first||solo);
   if(human&&first){
    if(locked){
     const pt=dummy.point().sub(cam.position);
     aimX=Math.atan2(-pt.x,-pt.z);aimY=Math.atan2(pt.y,Math.hypot(pt.x,pt.z))-.026
    }
    cam.rotation.set(.026+aimY-Math.atan(.32*Math.tan(cam.fov*PI/360)/cam.zoom),aimX,0,'YXZ')
   }
  }
  if(room.range){
   const ads=first&&sight.active&&!loading;
   if(offFired&&pair){room.range.hit(first,false,aimX,aimY,secondary,1);offFired=false}
   if(fired){room.range.hit(first,ads,aimX,aimY,G,sight.power);fired=false}
   room.range.update(dt,first,ads)
  }
  if(sight)sight.render(first&&sight.active&&!loading,aimX,aimY,kick);
  else renderer.render(scene,cam)
  markers?.render(solo,drag)
 }
 function tick(now){
  frame=0;if(dead||!visible||document.hidden||!ready)return;
  const dt=last?Math.min((now-last)*.001,.1):0;last=now;
  if(!paused){
   if(!drag)time+=dt;
   age+=dt;offAge+=dt;triggerState?.tick(dt);if(pair)leftTrigger?.tick(dt);if(melee)combatTick()
  }
  if(dirty||!paused||pan){render(dt);dirty=false}
  if(!paused||pan)wake()
 }
 // Build the next model at the origin. Keep the old model visible while its replacement loads.
 let isolated=false;
 function isolate(on){
  isolated=on;
  const others=on?window.WZ_GUNSMITH_UI.fitRisk(item.id,selected[host.dataset.slotFocus],selected).other:[];
  for(const [obj] of G.attached)obj.visible=!others.includes(obj.name);
  markers?.setup(G);
  const control=host.parentElement?.querySelector('.gs-separate');
  if(control){
   control.textContent=on?'显示全部':'隐藏冲突件';
   control.setAttribute('aria-pressed',String(on))
  }
  dirty=true;wake()
 }
 async function rebuild(){
  if(isolated)isolate(false);
  if(!bench||!ready||dead)return;
  const ticket=++revision,assets=resources();
  host.dataset.swapping='true';
  try{
   const config=await upgrades(host,item,d,assets);
   if(dead||ticket!==revision){assets.release();return}
   const next=gunModel(group(),assets,d,gunMaps,config,item);
   const aiming=sight?.active,level=sight?.index||0,same=selected.scope===config.selected.scope;
   triggerState?.cancel();host.silence();sight?.dispose();
   G.anchor.removeFromParent();G.tank?.removeFromParent();
   const previous=gunAssets;gunAssets=assets;
   G=next;selected=config.selected;room.range?.configure(selected);
   root.add(G.anchor);if(G.tank)root.add(G.tank);
   center=G.standard.getCenter(vec());dims=G.standard.getSize(vec());
   sight=collimator(host,assets,renderer,scene,cam,orbit,G,d);
   if(first&&aiming)sight?.set(true,same?level:0);
   triggerState?.refreshStats(window.WZ_GUNSMITH_UI.previewStats(item.id,selected));
   mode='';age=Infinity;fired=false;host.configured(selected,G.notes);markers?.setup(G);
   render();previous.release();dirty=true;wake()
  }catch(e){
   if(assets!==gunAssets)assets.release();
   if(!dead&&ticket===revision){
    console.warn('改枪台装配',e);host.dataset.swapError='true';
    const note=host.querySelector('.aw-parts span');if(note)note.textContent='模型加载失败，点选配件重试'
   }
  }finally{if(!dead&&ticket===revision)delete host.dataset.swapping}
 }
 async function load(){
  const data=await acquire(type+'/'+item.id);if(dead)return;
  d=data.d;r=data.r;
  const initialBuild=host.dataset.build;
  const [images,skin,walls,fx,config]=await Promise.all([res.textures(d.textures),res.texture(r.steve),res.textures(r.textures),data.f?.[d.flash]&&res.texture(data.f[d.flash]),gun&&upgrades(host,item,d,gunAssets)]);
  if(dead){res.release();gunAssets?.release();return}
  room=workshop(scene,res,type,walls,r.target);A=actor(root,res,r,skin);
  if(gun){
   gunMaps=images;
   G=gunModel(root,gunAssets,d,images,config,item);selected=config.selected;
   center=G.standard.getCenter(vec());dims=G.standard.getSize(vec());
   if(host.ctl('selector')){
    triggerState=trigger(host,item,shoot);dummy=mannequin(host,scene,res,r,skin,rangeChange);
    room.range=rangeFeedback(host,scene,res,room.plates,cam,dummy,item,selected)
   }
   if(fx&&!['bf1:lunge_mine','bf1:syringe','rebel:bq01'].includes(item.id)){
    flash=new T.Sprite(res.hold(new T.SpriteMaterial({map:fx,transparent:true,blending:T.AdditiveBlending,depthWrite:false})));scene.add(flash)
   }
   host.configured(selected,G.notes);
   markers?.setup(G);
   sight=collimator(host,gunAssets,renderer,scene,cam,orbit,G,d)
  }else{
   d.itemKey=item.iconItem;M=handWeapon(root,res,d,images)
  }
  preparePair(images,skin,config);
  if(melee)bindCombat();reset();
  if(bench&&benchAngles.get(item.id)?.camera===gunView){
   const saved=benchAngles.get(item.id);({rotation,tilt,zoom,auto}=saved);
   if(first&&saved.active)sight?.set(true,saved.id===selected?.scope?saved.index:0)
  }
  resize();ready=true;render();host.loaded(d,0,paused);host.camera(first,solo);wake();
  if(bench&&initialBuild!==host.dataset.build)rebuild()
 }
 const ro=new ResizeObserver(resize);ro.observe(canvas);
 const io=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible){dirty=true;wake()}else{stop();host.silence()}
 });io.observe(canvas);
 const visibility=()=>{if(document.hidden){stop();host.silence()}else{dirty=true;wake()}};
 document.addEventListener('visibilitychange',visibility);
 const distance=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 canvas.oncontextmenu=e=>{if((first||pair)&&gun)e.preventDefault()};
 canvas.onpointerdown=e=>{
  if(pairInput(e))return;
  if(first&&gun&&e.button===2){host.view?.command('aim');return}
  canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(points.size===2){baseZoom=zoom;dist=Math.max(1,distance())}
  drag={x:e.clientX,y:e.clientY};auto=0
 };
 canvas.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(dummy?.editing&&drag)dummy.rotate((e.clientX-drag.x)*.017);
  else if(first&&(sight?.active||dummy?.active)&&drag&&(sight?.active||points.size===1)){
   if(points.size===1){
    locked=false;
    const speed=1.01/(canvas.clientHeight*(sight.active?sight.power:zoom));
    aimX=clamp(aimX+(e.clientX-drag.x)*speed,-.68,.68);
    aimY=clamp(aimY+(e.clientY-drag.y)*speed,dummy?.active?-.44:-.155,.55)
   }
  }else if(points.size>1)zoom=clamp(baseZoom*distance()/dist,.62,2.45);
  else if(drag){
   rotation+=(e.clientX-drag.x)*.012;
   tilt=clamp(tilt+(e.clientY-drag.y)*.008,-.82,.82)
  }
  drag={x:e.clientX,y:e.clientY};dirty=true;wake()
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{dualPointer.get(e.pointerId)?.release();dualPointer.delete(e.pointerId);points.delete(e.pointerId);drag=points.size?[...points.values()][0]:null;if(!drag&&markers){markers.sort();dirty=true;wake()}};
 return {load,rebuild,highlight(id){if(isolated)isolate(false);markers?.highlight(id);if(G?.omitted.has(id)&&inspect)magnify(false);dirty=true;wake()},command(k){
  if(!ready)return;
  if(dummy?.editing)return;
  pairCommand(k);
  if(['first','third','solo'].includes(k)){locked=true;room.range?.clear();dummy?.restore()}
  if(k==='separate'&&solo&&bench&&!host.dataset.swapping)isolate(!isolated);
  if(isolated&&['first','third','home','solo'].includes(k))isolate(false);
  if(k==='macro'&&solo&&markers)magnify(!inspect);
  if(['first','third','home'].includes(k)&&markers){magnify(false);if(k!=='home'){pan=false;offset.set(0,0,0);detailZoom=1}}
  if(['left','right','home','solo'].includes(k))markers?.sort();
  if(k==='first'||k==='third'||k==='solo'){
   if(trail)trail(M.handle,M.host,1,0);
   first=k==='first';solo=gun&&k==='solo';if(!first)sight?.set(false);
   if(gun)gunView=k;else preferredView=k;
   zoom=1;rotation=solo?(bench||selected?.laser?1.25:-1.31):gun?1.18:1.19;tilt=solo?.12:.235;auto=1;host.camera(first,solo)
  }
  if(first&&sight){
   if(k==='aim')sight.set(!sight.active);
   if(k==='power')sight.set(true,sight.index+1);
   if(sight.active&&(k==='left'||k==='right'))aimX=clamp(aimX+(k==='left'?1:-1)*.05/sight.power,-.68,.68)
  }
  if(first&&dummy?.active&&sight?.active&&['left','right'].includes(k))locked=false;
  if(k==='selector'&&triggerState){
   triggerState.change();
   const ui=window.WZ_GUNSMITH_UI;
   ui.setRangeMode(item.id,host.dataset.fire,selected);
   const stats=ui.previewStats(item.id,selected,host.dataset.fire);
   triggerState.refreshStats(stats);leftTrigger?.refreshStats(stats);
   room.range?.configure(selected);
   host.querySelectorAll('.aw-stats b').forEach((e,i)=>e.textContent=String(+Number([stats.damage,stats.mag,stats.rpm][i]||0).toFixed(2)))
  }
  if(k==='press')triggerState?.press();
  if(['reload','pause','home'].includes(k))triggerState?.cancel();
  if(melee&&k==='pause')stopMelee();
  if(melee&&k==='action')startMelee();
  else if(k==='action'&&triggerState){triggerState.press();triggerState.release()}
  else if(k==='action'||(k==='reload'&&G?.loadTime)){
   setPause(false);age=0;last=0;mode=k==='reload'?'reload':'fire';
   duration=mode==='reload'?G.loadTime:G.fireTime;
   host.play(mode)
  }
  if(k==='pause'){setPause(!paused);if(paused)host.silence()}
  if(k==='home'){room.range?.clear();dummy?.restore();host.silence();reset()}
  if(k==='larger'||k==='smaller')zoom=clamp(zoom*(k==='larger'?1.23:1/1.23),.62,2.45);
  if(k==='left'||k==='right'){auto=0;rotation+=(k==='left'?-1:1)*.32}
  dirty=true;wake()
 },dispose(){
  if(ready&&bench)benchAngles.set(item.id,{camera:gunView,rotation,tilt,zoom,auto,active:sight?.active,index:sight?.index,id:selected?.scope});
  dead=true;stop();fightEvents.abort();dummy?.dispose();triggerState?.dispose();leftTrigger?.dispose();ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',visibility);
  sight?.dispose();gunAssets?.release();res.release();renderer.dispose();renderer.forceContextLoss()
 }}
}


const icons={
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 pause:'M8 5v14m8-14v14',play:'M6 4l13 8-13 8z',
 smaller:'M5 12h14',larger:'M5 12h14M12 5v14',
 home:'M3 5v6h6 M3 10a9 9 0 1 1 2 8',
 guns:'M12 2v5m0 10v5M2 12h5m10 0h5M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0M11 12h2',
 armor:'M12 3L3 6v6q1 6 9 10 8-4 9-10V6z M12 7v10M8 11h8',
 melee:'M4 20l6-6m-5-1 6 6M9 13l8-10h4v4l-10 8'
};
const ico=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
let audible=false,soundChosen=false;
const labels={guns:['试射靶场','试射'],armor:['装备更衣室','试穿'],melee:['近战训练场','挥击']};
const otherActions={'bf1:lunge_mine':'突刺','rebel:bq01':'呼叫','bf1:syringe':'使用'};
function button(k,label,content=ico(k)){
 return '<button type="button" title="'+label+'" aria-label="'+label+'" data-tool="'+k+'">'+content+'</button>'
}
class Armory extends HTMLElement{
 connectedCallback(){
  const type=this.dataset.type,k=this.dataset.key;
  if(!soundChosen)audible=type==='armor';
  const x=window.WZ_GUIDES[type].find(i=>i.id===k);if(!x)return;
  const [title,action]=labels[type];
  const act=otherActions[k]||(/shield/.test(x.iconItem)?'格挡':action);
  const stats=type==='guns'?[['伤害',x.damage],['弹匣',x.mag],['射速',x.rpm]]:type==='armor'?[['护甲',x.armorStats?.armor],['韧性',x.armorStats?.toughness],['耐久',x.armorStats?.durability]]:/shield/.test(x.iconItem)?[['类型','盾牌'],['等级',x.tier],['持握',x.handed?.split('（')[0]]]:[['伤害',x.damageValue],['攻速',x.speedValue],x.handed?['持握',x.handed]:['类型',x.weaponType]];
  this.innerHTML='<div class="aw-frame"><div class="aw-hd"><strong>'+ico(type)+title+'</strong><span>拖动旋转 · 双指缩放</span></div>'+
   '<div class="aw-stage"><canvas tabindex="0" aria-label="三维模型，左右方向键旋转，加减键缩放"></canvas><div class="aw-status" role="status">正在装配模型…</div><div class="aw-stats"></div></div>'+
   '<div class="aw-bar">'+button('action',act,ico(type)+'<b>'+act+'</b>')+'<div class="aw-options"></div>'+
   '<div class="aw-buttons">'+button('smaller','缩小')+button('larger','放大')+button('home','复位')+button('pause','暂停')+button('mute','打开声音')+'</div></div></div>';
  if(type!=='armor'){
   const head=this.querySelector('.aw-hd');
   head.querySelector('span').remove();
   head.insertAdjacentHTML('beforeend','<div class="aw-view">'+(type==='guns'?button('solo','仅枪械','仅枪械'):'')+button('third','第三人称','第三人称')+button('first','第一人称','第一人称')+'</div>');
   if(type==='guns')this.querySelector('[data-tool=action]').insertAdjacentHTML('afterend',button('reload','换弹','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12v4L15 21H4L7 7z M7 7h11M10 17l1-6"/></svg><b>换弹</b>'));
  }
  if(type==='guns'){
   this.querySelector('.aw-stage').insertAdjacentHTML('beforeend','<div class="aw-power" hidden></div>'+(otherActions[k]?'':button('selector','切换射击模式','单发')));
   this.querySelector('.aw-options').innerHTML=button('aim','开镜瞄准',ico('guns')+'<b>开镜</b>')+button('power','切换倍率','⇄')
  }
  const row=this.querySelector('.aw-stats');
  for(const [name,value]of stats){
   const e=document.createElement('span');e.textContent=name;
   const b=document.createElement('b');b.textContent=value??'—';e.append(b);row.append(e)
  }
  this.ctl=k=>this.querySelector('[data-tool="'+k+'"]');
  const canvas=this.querySelector('canvas');
  this.querySelectorAll('button').forEach(b=>b.disabled=true);
  this.onclick=e=>{
   const k=e.target.closest('[data-tool]')?.dataset.tool;if(!k)return;
   if((k==='action'||k==='offhand')&&(this.ctl('selector')||this.dataset.combat==='true')&&(e.detail||e.pointerType))return;
   if(k==='mute'){soundChosen=true;audible=!audible;if(audible&&this.dataset.type!=='armor'){unlockShots();prepShot(this)}this.soundIcon();if(!audible)this.silence()}
   else this.view?.command(k)
  };
  canvas.onkeydown=e=>{
   if(e.code==='Space'&&this.ctl('selector')){e.preventDefault();e.stopPropagation();if(!e.repeat)this.view?.command('press');return}
   const k=({ArrowLeft:'left',ArrowRight:'right','+':'larger','=':'larger','-':'smaller','0':'home','r':'reload','v':'aim','b':'power',' ':'action'})[e.key];
   if(k){e.preventDefault();e.stopPropagation();this.view?.command(k)}
  };
  const fail=error=>{
   if(!this.isConnected)return;
   console.warn('装备展示',k,error);
   this.view?.dispose();this.view=null;this.dataset.ready='fallback';
   this.querySelector('.aw-status').textContent='当前浏览器无法显示三维模型，仍可查阅下方资料。';
  };
  this.loader=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting||!this.isConnected||this.view)return;
   this.loader.disconnect();
   try{this.view=(type==='armor'?stage:heldStage)(this,canvas,type,x);this.view.load().catch(fail)}catch(error){fail(error)}
  },{rootMargin:'180px'});
  this.loader.observe(canvas);
 }
 design(){return document.querySelector('#armor-craft [data-design][aria-pressed="true"]')?.dataset.design||''}
 selectDesign(v){
  const select=this.querySelector('select');if(select)select.value=v;
  this.view?.change(v)
 }
 camera(first,solo=false){
  this.dataset.camera=solo?'solo':first?'first':'third';
  for(const k of ['solo','first','third'])this.ctl(k)?.setAttribute('aria-pressed',String(k===this.dataset.camera))
 }
 setBuild(raw){
  const json=JSON.stringify(raw);
  if(json===this.dataset.build&&!this.dataset.swapError)return;
  delete this.dataset.swapError;this.dataset.build=json;
  this.view?.rebuild?.()
 }
 selectSocket(id){
  this.dataset.slotFocus=id;this.view?.highlight?.(id)
 }
 configured(selected,notes){
  this.querySelector('.aw-parts')?.remove();
  this.querySelector('.aw-slots')?.remove();
  const key=this.dataset.key,bench=this.hasAttribute('data-build'),labels=Object.values(selected).map(i=>window.WZ_GUNSMITH.attachments[i]?.name).filter(Boolean);
  this.dataset.parts=Object.values(selected).join(',');
  const stats=window.WZ_GUNSMITH_UI?.previewStats?.(key,selected);
  if(stats)this.querySelectorAll('.aw-stats b').forEach((e,i)=>e.textContent=String(+Number([stats.damage,stats.mag,stats.rpm][i]||0).toFixed(2)));
  if(bench&&!this.closest('.gs-dock')){
   const spec=window.WZ_GUNSMITH.guns[key],shortcuts=document.createElement('div');
   shortcuts.className='aw-slots';
   const titles={scope:'瞄具',muzzle:'枪口',stock:'枪托',grip:'握把',laser:'激光',extended_mag:'弹匣'};
   for(const [slot,title] of Object.entries(titles)){
    if(!spec.allow?.includes(slot))continue;
    const b=document.createElement('button');b.type='button';b.dataset.gsAction='slot';b.dataset.slot=slot;
    b.textContent=title;b.title=selected[slot]?window.WZ_GUNSMITH.attachments[selected[slot]].name:'选择'+title;
    if(selected[slot])b.className='installed';
    shortcuts.append(b)
   }
   if(shortcuts.childElementCount)this.querySelector('.aw-frame').append(shortcuts)
  }
  const info=document.createElement('div');info.className='aw-parts';
  const summary=document.createElement('span');summary.textContent=(notes.length?[...new Set(notes)].join(' · ')+' ／ ':'')+(labels.length?labels.join(' · '):'原厂配置');info.append(summary);
  const jump=document.createElement('button');jump.textContent=bench?'枪械详情':'改枪台';jump.dataset.go='#/gear/'+(bench?'gun':'gunsmith')+'/'+encodeURIComponent(key);
  info.append(jump);this.querySelector('.aw-frame').append(info)
 }
 loaded(d,i,paused){
  this.querySelectorAll('button').forEach(b=>b.disabled=false);
  this.reloadSrc=d.reloadAudio?'data:audio/mp4;base64,'+d.reloadAudio:null;
  if(this.ctl('reload')&&!d.loader?.length)this.ctl('reload').remove();
  this.audioSrc=d.audio?'data:audio/mp4;base64,'+d.audio:null;
  this.ctl('mute').disabled=!d.audio&&this.dataset.type!=='armor';this.soundIcon();this.paused(paused);
  if(d.variants?.length>1){
   const select=document.createElement('select');select.setAttribute('aria-label','装备款式');
   for(const [name]of d.variants)select.add(new Option(name,name));
   select.selectedIndex=i;
   select.onchange=()=>{
    const button=Array.from(document.querySelectorAll('#armor-craft [data-design]')).find(b=>b.dataset.design===select.value);
    if(button)button.click();else this.selectDesign(select.value)
   };
   this.querySelector('.aw-options').append(select)
  }
  this.dataset.ready='true';this.querySelector('.aw-status').remove()
 }
 icon(key,name,text,on){
  const b=this.ctl(key);b.title=text;b.setAttribute('aria-label',text);b.innerHTML=ico(name);b.setAttribute('aria-pressed',String(on))
 }
 soundIcon(){this.icon('mute',audible?'sound':'mute',!this.audioSrc&&this.dataset.type!=='armor'?'无对应音效':audible?'关闭声音':'打开声音',audible)}
 paused(p){this.icon('pause',p?'play':'pause',p?'继续':'暂停',p)}
 play(mode){
  if(mode==='fire'&&this.ctl('selector')&&audible&&this.audioSrc){
   this.audio?.pause();if(playShot(this))return
  }
  this.silence();
  const src=mode==='reload'?this.reloadSrc:this.audioSrc;
  if(!audible||!src)return;
  this.stream(src)
 }
 stream(src){
  const sound=this.audio??=new Audio(src);if(sound.src!==src)sound.src=src;sound.volume=.48;
  sound.currentTime=0;sound.play().catch(()=>{})
 }
 silence(){
  stopImpact(this);this.hurtSound?.pause();this.trainingSound?.pause();this.audio?.pause();this.soundGeneration=(this.soundGeneration||0)+1;
  this.activeSounds?.forEach(o=>o.stop());this.activeSounds?.clear()
 }
 disconnectedCallback(){
  this.loader?.disconnect();this.view?.dispose();this.view=null;this.silence();
  if(this.audio){this.audio.removeAttribute('src');this.audio.load();this.audio=null}
  this.reloadSrc=null;this.audioSrc=null;this.buffer=null
 }
}
customElements.define('wz-arms',Armory);
})();

