// 地質時代 年表配置クイズ — データ定義
// 年代はいずれも研究・文献により幅があるおおよその目安値です（国際年代層序表などを参考に簡略化）。

// 代（累代・代）の区分。境界年代は Ma（100万年前）単位。
const ERAS = [
  { id: "hadean",      nameJa: "冥王代",  startMa: 4600, endMa: 4000, color: "#3a2d4d" },
  { id: "archean",     nameJa: "太古代",  startMa: 4000, endMa: 2500, color: "#4a3355" },
  { id: "proterozoic", nameJa: "原生代",  startMa: 2500, endMa: 541,  color: "#2c4a52" },
  { id: "paleozoic",   nameJa: "古生代",  startMa: 541,  endMa: 252,  color: "#2d5c4a" },
  { id: "mesozoic",    nameJa: "中生代",  startMa: 252,  endMa: 66,   color: "#5c4a2d" },
  { id: "cenozoic",    nameJa: "新生代",  startMa: 66,   endMa: 0,    color: "#5c2d3a" }
];

// 紀の区分（顕生代＝古生代・中生代・新生代のみ。先カンブリア時代は代までとする）。
const PERIODS = [
  { id: "cambrian",      nameJa: "カンブリア紀", eraId: "paleozoic", startMa: 541, endMa: 485,  color: "#356654",
    events: ["カンブリア爆発（動物の主要な門がほぼ出そろう急速な多様化）", "三葉虫など硬い殻・体を持つ動物が繁栄"] },
  { id: "ordovician",    nameJa: "オルドビス紀", eraId: "paleozoic", startMa: 485, endMa: 444,  color: "#2d5c4a",
    events: ["浅い海で生物がさらに多様化", "植物が陸上に進出し始める", "紀末にオルドビス紀末の大量絶滅（五大絶滅の一つ）"] },
  { id: "silurian",      nameJa: "シルル紀",     eraId: "paleozoic", startMa: 444, endMa: 419,  color: "#356654",
    events: ["顎を持つ魚類（顎口類）が出現", "サンゴ礁が発達"] },
  { id: "devonian",      nameJa: "デボン紀",     eraId: "paleozoic", startMa: 419, endMa: 359,  color: "#2d5c4a",
    events: ["「魚の時代」と呼ばれ顎口類が繁栄", "昆虫・両生類が陸上に進出"] },
  { id: "carboniferous", nameJa: "石炭紀",       eraId: "paleozoic", startMa: 359, endMa: 299,  color: "#356654",
    events: ["巨大なシダ植物の大森林が広がる（石炭のもとになる地層が形成）", "大気中の酸素濃度が上昇し、爬虫類が出現"] },
  { id: "permian",       nameJa: "ペルム紀",     eraId: "paleozoic", startMa: 299, endMa: 252,  color: "#2d5c4a",
    events: ["超大陸パンゲアが形成される", "紀末にP-T境界大量絶滅（史上最大の大量絶滅）"] },
  { id: "triassic",      nameJa: "三畳紀",       eraId: "mesozoic",  startMa: 252, endMa: 201,  color: "#665033",
    events: ["P-T境界の大量絶滅後、恐竜が出現", "小型の初期哺乳類も出現"] },
  { id: "jurassic",      nameJa: "ジュラ紀",     eraId: "mesozoic",  startMa: 201, endMa: 145,  color: "#5c4a2d",
    events: ["恐竜が多様化し繁栄する", "始祖鳥に代表される鳥類が出現"] },
  { id: "cretaceous",    nameJa: "白亜紀",       eraId: "mesozoic",  startMa: 145, endMa: 66,   color: "#665033",
    events: ["花を咲かせる被子植物が出現・多様化", "紀末にK-Pg境界大量絶滅（恐竜の絶滅）"] },
  { id: "paleogene",     nameJa: "古第三紀",     eraId: "cenozoic",  startMa: 66,  endMa: 23,   color: "#663242",
    events: ["恐竜絶滅後、哺乳類が適応放散し多様化", "初期の霊長類が出現"] },
  { id: "neogene",       nameJa: "新第三紀",     eraId: "cenozoic",  startMa: 23,  endMa: 2.6,  color: "#5c2d3a",
    events: ["草原（サバンナ）が世界的に広がる", "人類の祖先（猿人）が出現"] },
  { id: "quaternary",    nameJa: "第四紀",       eraId: "cenozoic",  startMa: 2.6, endMa: 0,    color: "#663242",
    events: ["氷期と間氷期が繰り返す", "ホモ・サピエンスが出現し、農耕・文明が始まる"] }
];

// カテゴリ別の色分け（クイズ用チップ・詳細モーダルのバッジに使用）
const CATEGORIES = {
  formation:   { label: "地球の形成",     color: "#8f8fbd" },
  geo_record:  { label: "地質学的記録",   color: "#9aa5bd" },
  life_origin: { label: "生命の起源",     color: "#57d9c6" },
  evolution:   { label: "生命の進化",     color: "#5fb8ff" },
  environment: { label: "地球環境の変化", color: "#ffb454" },
  extinction:  { label: "大量絶滅",       color: "#ff6b81" },
  human:       { label: "人類の進化・歴史", color: "#c792ea" }
};

// yearsAgo は「現在から何年前か」を年単位で表した数値。
const EVENTS = [
  {
    id: "earth_formation",
    name: "地球の誕生",
    icon: "🌍",
    yearsAgo: 4600000000,
    category: "formation",
    desc: "微惑星が衝突・合体を繰り返し、原始地球が形成されたと考えられている。太陽系そのものもほぼ同じ頃に誕生した。"
  },
  {
    id: "oldest_rock",
    name: "現存する最古の岩石ができる",
    icon: "🪨",
    yearsAgo: 4000000000,
    category: "geo_record",
    desc: "カナダ北部で見つかったアカスタ片麻岩など、現在確認されている中で最も古い岩石がこの頃に形成された。"
  },
  {
    id: "life_origin",
    name: "生命の誕生（最古の生命の証拠）",
    icon: "🧫",
    yearsAgo: 3800000000,
    category: "life_origin",
    desc: "堆積岩に残された化学的な痕跡などから、この頃にはすでに最初の生命が誕生していたと考えられている。詳しい起源はまだ解明されていない。"
  },
  {
    id: "cyanobacteria",
    name: "光合成生物（シアノバクテリア）の出現",
    icon: "🦠",
    yearsAgo: 2700000000,
    category: "evolution",
    desc: "水と二酸化炭素から酸素を放出する光合成を行うシアノバクテリアが出現し、以後の地球の大気を大きく変えていくことになる。"
  },
  {
    id: "great_oxidation",
    name: "大酸化イベント",
    icon: "💨",
    yearsAgo: 2400000000,
    category: "environment",
    desc: "シアノバクテリアの光合成によって放出された酸素が大気中に急速に蓄積し、それまで酸素の少なかった地球環境が一変した。"
  },
  {
    id: "eukaryote",
    name: "真核生物の出現",
    icon: "🔵",
    yearsAgo: 2100000000,
    category: "evolution",
    desc: "核や細胞小器官を持つ複雑な細胞（真核細胞）が出現。後の多細胞生物の進化につながる重要なステップとなった。"
  },
  {
    id: "snowball_earth_1",
    name: "全球凍結",
    icon: "❄️",
    yearsAgo: 2300000000,
    category: "environment",
    group: "snowball_earth",
    desc: "地球史上、少なくとも3回起きたとされる全球凍結のうち最初のもの。大酸化イベントの直後に起こり、温室効果ガスであったメタンが酸素と反応して減少したことなどが寒冷化の一因と考えられている。"
  },
  {
    id: "snowball_earth_2",
    name: "全球凍結",
    icon: "❄️",
    yearsAgo: 717000000,
    category: "environment",
    group: "snowball_earth",
    desc: "地球史上、少なくとも3回起きたとされる全球凍結のうち2回目。原生代末に起こり、赤道付近まで氷床が広がる大規模な寒冷化だったとされる。"
  },
  {
    id: "snowball_earth_3",
    name: "全球凍結",
    icon: "❄️",
    yearsAgo: 650000000,
    category: "environment",
    group: "snowball_earth",
    desc: "地球史上、少なくとも3回起きたとされる全球凍結のうち3回目（最後）。この後まもなく、大型で軟らかい体を持つ多細胞生物（エディアカラ生物群）が出現する。"
  },
  {
    id: "ediacaran",
    name: "エディアカラ生物群の出現",
    icon: "🪼",
    yearsAgo: 600000000,
    category: "evolution",
    desc: "全球凍結の後、大型で軟らかい体を持つ多細胞生物群（エディアカラ生物群）が世界各地で見つかるようになる。"
  },
  {
    id: "cambrian_explosion",
    name: "カンブリア大爆発",
    icon: "🦐",
    yearsAgo: 541000000,
    category: "evolution",
    desc: "現在見られる動物の主要なグループ（門）のほとんどが、比較的短期間のうちに一気に出そろったとされる急速な多様化。古生代の始まりでもある。"
  },
  {
    id: "ozone_layer",
    name: "オゾン層の形成",
    icon: "🛡️",
    yearsAgo: 500000000,
    category: "environment",
    desc: "大気中に蓄積した酸素の一部が紫外線の作用でオゾンに変わり、成層圏にオゾン層が形成された。有害な紫外線が地表に届きにくくなったことで、生物が陸上へ進出できる環境が整っていった。"
  },
  {
    id: "plants_on_land",
    name: "植物の上陸",
    icon: "🌿",
    yearsAgo: 470000000,
    category: "evolution",
    desc: "コケ植物に近い原始的な植物が陸上に進出し始めた。以後、陸上生態系の基盤が整っていく。"
  },
  {
    id: "ordovician_extinction",
    name: "オルドビス紀末の大量絶滅",
    icon: "☠️",
    yearsAgo: 445000000,
    category: "extinction",
    desc: "地球史上の「五大大量絶滅」の一つ。海水準の低下や急激な気候変動により、海生生物の多くが姿を消した。"
  },
  {
    id: "fish_jaw",
    name: "顎を持つ魚類の繁栄",
    icon: "🐟",
    yearsAgo: 400000000,
    category: "evolution",
    desc: "デボン紀は「魚の時代」とも呼ばれ、顎を持つ魚類（顎口類）が多様化し、海と淡水の生態系で優占するようになった。"
  },
  {
    id: "animals_on_land",
    name: "動物の上陸（昆虫・両生類）",
    icon: "🐸",
    yearsAgo: 365000000,
    category: "evolution",
    desc: "節足動物に続き、魚類から進化した両生類が陸上に進出。四肢を使って陸上を移動する脊椎動物が現れた。"
  },
  {
    id: "coal_forest",
    name: "大森林の広がり（石炭紀）",
    icon: "🌲",
    yearsAgo: 300000000,
    category: "environment",
    desc: "巨大なシダ植物などからなる森林が大陸に広がり、大気中の酸素濃度が現在より高い水準まで上昇した。石炭の元になった地層もこの頃に形成された。"
  },
  {
    id: "pt_extinction",
    name: "P-T境界大量絶滅",
    icon: "🌋",
    yearsAgo: 252000000,
    category: "extinction",
    desc: "史上最大規模とされる大量絶滅。海生生物の種の90%以上、陸上生物の多くも絶滅したと推定され、古生代と中生代の境界となった。"
  },
  {
    id: "dinosaur_appear",
    name: "恐竜の出現",
    icon: "🦖",
    yearsAgo: 230000000,
    category: "evolution",
    desc: "P-T境界の大量絶滅後、三畳紀に恐竜が出現。以後、中生代を通じて陸上生態系の主役となっていく。"
  },
  {
    id: "mammal_appear",
    name: "哺乳類の出現",
    icon: "🐭",
    yearsAgo: 200000000,
    category: "evolution",
    desc: "恐竜とほぼ同じ頃、小型で夜行性の初期哺乳類が出現した。中生代を通じて多くはネズミほどの大きさにとどまった。"
  },
  {
    id: "bird_appear",
    name: "鳥類の出現",
    icon: "🐦",
    yearsAgo: 150000000,
    category: "evolution",
    desc: "始祖鳥（アーケオプテリクス）に代表されるように、羽毛を持つ恐竜の一系統から鳥類が進化したと考えられている。"
  },
  {
    id: "flowering_plants",
    name: "被子植物（花を咲かせる植物）の出現",
    icon: "🌸",
    yearsAgo: 130000000,
    category: "evolution",
    desc: "白亜紀に入り、花を咲かせ果実や種子をつくる被子植物が出現・多様化。昆虫との共進化も進んだ。"
  },
  {
    id: "kpg_extinction",
    name: "K-Pg境界大量絶滅（恐竜の絶滅）",
    icon: "☄️",
    yearsAgo: 66000000,
    category: "extinction",
    desc: "巨大隕石の衝突などをきっかけに、鳥類を除く恐竜をはじめ多くの生物が絶滅。中生代が終わり、新生代が始まった。"
  },
  {
    id: "mammal_diversify",
    name: "哺乳類の多様化・霊長類の出現",
    icon: "🐒",
    yearsAgo: 60000000,
    category: "evolution",
    desc: "恐竜が姿を消した後、空いた生態的地位に哺乳類が適応放散し急速に多様化。この頃、初期の霊長類も出現した。"
  },
  {
    id: "human_ancestor",
    name: "人類（猿人）の出現",
    icon: "🦴",
    yearsAgo: 7000000,
    category: "human",
    desc: "アフリカで、ヒトの系統が他の類人猿の系統から分岐したと考えられている。直立二足歩行を特徴とする初期の人類が現れた。"
  },
  {
    id: "homo_sapiens",
    name: "ホモ・サピエンスの出現",
    icon: "🧑",
    yearsAgo: 200000,
    category: "human",
    desc: "アフリカで現生人類（ホモ・サピエンス）が出現。その後、世界各地へと拡散していった。"
  }
];
