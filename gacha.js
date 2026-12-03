
const elements = [
  {name:"Fogo",icon:"🔥"},
  {name:"Gelo",icon:"❄️"},
  {name:"Raio",icon:"⚡"},
  {name:"Natureza",icon:"🌿"},
  {name:"Água",icon:"💧"},
  {name:"Trevas",icon:"🌑"},
  {name:"Luz",icon:"✨"},
  {name:"Vento",icon:"🌪️"}
];

const firstNames = [
  "Akira","Yumi","Ryu","Hana","Kaito",
  "Sora","Ren","Aiko","Takashi","Mei"
];

const lastNames = [
  "Kazuki","Hoshino","Mizuki","Kurogane","Amamiya",
  "Fujimoto","Shirakawa","Hayashi","Tachibana","Kisaragi"
];

const rarityColors = {
  R:"#aaaaaa",
  SR:"#55aaff",
  SSR:"#c16aff",
  UR:"#ffbd45"
};

const rarityPower = {
  R:80, SR:130, SSR:200, UR:300
};

// Catálogo fixo: os personagens não mudam ao reabrir o jogo.
const characters = [];

for (let i = 0; i < 100; i++) {
  let rarity;

  if (i < 50) rarity = "R";
  else if (i < 80) rarity = "SR";
  else if (i < 95) rarity = "SSR";
  else rarity = "UR";

  const element = elements[i % 8];

  characters.push({
    id:i + 1,
    name:firstNames[Math.floor(i / 10)] +
      " " + lastNames[i % 10],
    element:element.name,
    icon:element.icon,
    rarity:rarity,
    power:rarityPower[rarity],
    hp:rarityPower[rarity] * 5
  });
}

let gachaData;

try {
  gachaData = JSON.parse(
    localStorage.getItem("animeGachaData")
  );
} catch {
  gachaData = null;
}

if (!gachaData || !Array.isArray(gachaData.collection)) {
  gachaData = {
    crystals:3200,
    coins:32000,
    pity:0,
    collection:[],
    selectedTeam:[]
  };
}

gachaData.pity = Number(gachaData.pity) || 0;
gachaData.crystals = Number(gachaData.crystals) || 0;
gachaData.coins = Number(gachaData.coins) || 0;

gachaData.collection = gachaData.collection.filter(
  id => characters.some(c => c.id === id)
);

gachaData.selectedTeam = Array.isArray(gachaData.selectedTeam)
  ? gachaData.selectedTeam.filter(
      id => gachaData.collection.includes(id)
    ).slice(0,5)
  : [];

function saveGacha() {
  localStorage.setItem(
    "animeGachaData",
    JSON.stringify(gachaData)
  );
}

const gachaScreen = document.createElement("section");
gachaScreen.id = "gachaScreen";

gachaScreen.innerHTML = `
  <div class="gacha-header">
    <h2>✨ PORTAL DE INVOCAÇÃO</h2>
    <p>Desperte o poder dos guerreiros!</p>
  </div>

  <div class="currency">
    <div>💎 Cristais: <strong id="crystals"></strong></div>
    <div>🪙 Moedas: <strong id="coins"></strong></div>
  </div>

  <div class="banner">
    <div class="portal">🌌</div>
    <h2>PORTAL MÍSTICO</h2>
    <p>100 guerreiros esperando por você!</p>
    <p>Garantia SR ou superior a cada 10 invocações.</p>
  </div>

  <div class="summon-buttons">
    <button onclick="summon(1,'crystals')">1x 💎 160</button>
    <button onclick="summon(10,'crystals')">10x 💎 1600</button>
    <button onclick="summon(1,'coins')">1x 🪙 1600</button>
    <button onclick="summon(10,'coins')">10x 🪙 16000</button>
  </div>

  <p id="gachaMessage">Boa sorte, guerreiro!</p>

  <h3>🎴 Personagens invocados</h3>
  <div id="summonResults" class="summon-results"></div>

  <h3>📖 Minha coleção</h3>
  <p id="collectionCount"></p>
  <div id="collectionGrid" class="collection-grid"></div>

  <h3>⚔️ Minha equipe de batalha</h3>
  <p>Escolha até cinco personagens desbloqueados.</p>
  <div id="teamSelection" class="collection-grid"></div>
`;

document.querySelector(".game").appendChild(gachaScreen);

function drawCharacter(forceRare = false) {
  let rarity;

  const roll = Math.random() * 100;

  if (forceRare) {
    rarity = roll < 70 ? "SR" : roll < 95 ? "SSR" : "UR";
  } else {
    rarity = roll < 70 ? "R" :
      roll < 90 ? "SR" :
      roll < 98 ? "SSR" : "UR";
  }

  const pool = characters.filter(c => c.rarity === rarity);

  return pool[Math.floor(Math.random() * pool.length)];
}

function summon(amount, currency) {
  const price = currency === "crystals" ? 160 : 1600;

  if (gachaData[currency] < price * amount) {
    document.getElementById("gachaMessage").textContent =
      "❌ Saldo insuficiente!";
    return;
  }

  gachaData[currency] -= price * amount;

  const results = [];

  for (let i = 0; i < amount; i++) {
    gachaData.pity++;

    const guaranteed = gachaData.pity >= 10;
    const character = drawCharacter(guaranteed);

    if (guaranteed) gachaData.pity = 0;

    if (!gachaData.collection.includes(character.id)) {
      gachaData.collection.push(character.id);
    } else {
      gachaData.coins += 500;
    }

    results.push(character);
  }

  const resultBox = document.getElementById("summonResults");
  resultBox.innerHTML = "";

  results.forEach(character => {
    const card = document.createElement("div");
    card.className = "gacha-card";
    card.style.borderColor = rarityColors[character.rarity];

    card.innerHTML = `
      <div>${character.icon}</div>
      <strong>${character.name}</strong>
      <small>${character.element}</small>
      <strong style="color:${rarityColors[character.rarity]}">
        ${character.rarity}
      </strong>
      <small>ATQ: ${character.power}</small>
    `;

    resultBox.appendChild(card);
  });

  document.getElementById("gachaMessage").textContent =
    "✨ Invocação concluída! Duplicatas viraram 500 moedas.";

  updateGacha();
}

function selectTeam(id) {
  const team = gachaData.selectedTeam;
  const position = team.indexOf(id);

  if (position !== -1) {
    team.splice(position, 1);
  } else {
    if (team.length >= 5) {
      document.getElementById("gachaMessage").textContent =
        "Sua equipe já tem cinco personagens!";
      return;
    }

    team.push(id);
  }

  saveGacha();
  updateGacha();
}

function updateGacha() {
  document.getElementById("crystals").textContent =
    gachaData.crystals;

  document.getElementById("coins").textContent =
    gachaData.coins;

  document.getElementById("collectionCount").textContent =
    gachaData.collection.length + " / 100 personagens";

  const grid = document.getElementById("collectionGrid");
  const teamGrid = document.getElementById("teamSelection");

  grid.innerHTML = "";
  teamGrid.innerHTML = "";

  gachaData.collection.forEach(id => {
    const character = characters.find(c => c.id === id);
    if (!character) return;

    const selected = gachaData.selectedTeam.includes(id);

    const card = document.createElement("div");
    card.className = "gacha-card";
    card.style.borderColor = rarityColors[character.rarity];

    card.innerHTML = `
      <div>${character.icon}</div>
      <strong>${character.name}</strong>
      <small>${character.element}</small>
      <strong>${character.rarity}</strong>
      <small>ATQ: ${character.power}</small>
    `;

    const button = document.createElement("button");
    button.textContent = selected ? "Remover da equipe" : "Adicionar à equipe";
    button.onclick = () => selectTeam(id);

    card.appendChild(button);
    grid.appendChild(card);

    if (selected) {
      const teamCard = card.cloneNode(true);
      teamCard.querySelector("button").remove();
      teamGrid.appendChild(teamCard);
    }
  });

  document.getElementById("collectionCount").textContent =
    gachaData.collection.length + " / 100 personagens | Equipe: " +
    gachaData.selectedTeam.length + " / 5";

  saveGacha();
}

updateGacha();
