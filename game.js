
let heroes = [];
let enemyHP = 1000;
let selected = 0;
let turn = "player";
let battleOver = true;

const team = document.getElementById("team");

function message(text) {
  document.getElementById("message").textContent = text;
}

function startBattle() {
  const selectedCharacters = gachaData.selectedTeam
    .map(id => characters.find(c => c.id === id))
    .filter(Boolean);

  if (selectedCharacters.length !== 5) {
    message("Você precisa escolher cinco personagens no Gacha!");
    return;
  }

  heroes = selectedCharacters.map(c => ({
    ...c,
    max: c.hp,
    currentHP: c.hp
  }));

  enemyHP = 1000;
  selected = 0;
  turn = "player";
  battleOver = false;

  render();
  message("⚔️ Batalha iniciada! Sua equipe está pronta!");
}

function render() {
  team.innerHTML = "";

  heroes.forEach((hero, index) => {
    const card = document.createElement("div");
    card.className = "hero" +
      (selected === index ? " selected" : "");

    card.innerHTML = `
      <div class="face">${hero.icon}</div>
      <strong>${hero.name}</strong>
      <p>${hero.element}</p>
      <p>${hero.rarity}</p>
      <p>HP: ${hero.currentHP}/${hero.max}</p>
      <p>ATQ: ${hero.power}</p>
      <button onclick="selectHero(${index})">Selecionar</button>
    `;

    if (hero.currentHP <= 0) card.style.opacity = "0.4";

    team.appendChild(card);
  });

  document.getElementById("enemyHealth").style.width =
    Math.max(0, enemyHP / 1000 * 100) + "%";

  document.getElementById("enemyHP").textContent =
    `HP: ${Math.max(0, enemyHP)} / 1000`;
}

function selectHero(index) {
  if (turn !== "player" || battleOver) return;
  if (heroes[index].currentHP <= 0) return;

  selected = index;
  render();
  message(heroes[index].name + " está pronto!");
}

function attack() {
  if (turn !== "player" || battleOver) return;

  const hero = heroes[selected];
  if (!hero || hero.currentHP <= 0) return;

  enemyHP = Math.max(0, enemyHP - hero.power);
  message(hero.name + " atacou! Dano: " + hero.power);

  finishPlayerTurn();
}

function special() {
  if (turn !== "player" || battleOver) return;

  const hero = heroes[selected];
  if (!hero || hero.currentHP <= 0) return;

  const damage = hero.power * 2;
  enemyHP = Math.max(0, enemyHP - damage);

  message(hero.name + " usou seu poder especial! Dano: " + damage);

  finishPlayerTurn();
}

function heal() {
  if (turn !== "player" || battleOver) return;

  heroes.forEach(hero => {
    if (hero.currentHP > 0) {
      hero.currentHP = Math.min(hero.max, hero.currentHP + 80);
    }
  });

  message("Sua equipe recuperou vida!");
  finishPlayerTurn();
}

function finishPlayerTurn() {
  render();

  if (enemyHP <= 0) {
    battleOver = true;
    message("🏆 VITÓRIA!");
    return;
  }

  turn = "enemy";
  setTimeout(enemyAttack, 1000);
}

function enemyAttack() {
  if (battleOver) return;

  const alive = heroes.filter(h => h.currentHP > 0);

  if (alive.length === 0) {
    battleOver = true;
    message("💀 DERROTA!");
    return;
  }

  const target = alive[Math.floor(Math.random() * alive.length)];
  target.currentHP = Math.max(0, target.currentHP - 70);

  render();

  if (heroes.every(h => h.currentHP <= 0)) {
    battleOver = true;
    message("💀 Sua equipe foi derrotada!");
    return;
  }

  turn = "player";
  selected = heroes.findIndex(h => h.currentHP > 0);

  render();
  message("Seu turno! Escolha sua próxima ação.");
}

render();
message("Monte sua equipe no Gacha e inicie uma batalha!");
