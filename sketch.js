// --- CONFIGURAÇÕES E VARIÁVEIS GLOBAIS ---
let gameState = 'MENU'; // MENU, INSTRUCTIONS, PLAY, GAMEOVER
let score = 0;
let credits = 100;
let energy = 100;
let water = 100;
let techLevel = 1;

// Elementos do jogo
let drones = [];
let crops = [];
let solarPanels = [];

// Temporizadores e Balanço
let gameTimer = 0;

function setup() {
  createCanvas(800, 600);
  
  // Inicializa a Fazenda Vertical (Crops)
  for (let i = 0; i < 4; i++) {
    crops.push({
      x: 150 + i * 160,
      y: 350,
      stage: 0, // 0: Semente, 1: Crescendo, 2: Pronto
      timer: random(100, 200),
      type: random(['Hidroponica', 'Sintropica'])
    });
  }
  
  // Inicializa Painéis Solares
  for (let i = 0; i < 3; i++) {
    solarPanels.push({
      x: 200 + i * 180,
      y: 120,
      charge: 0,
      maxCharge: 100
    });
  }
  
  // Inicializa Drones de Monitoramento
  for (let i = 0; i < 2; i++) {
    drones.push({
      x: random(100, 700),
      y: random(200, 300),
      targetX: random(100, 700),
      speed: 2
    });
  }
}

function draw() {
  background(10, 25, 20); // Tom escuro tecnológico/esmeralda
  
  if (gameState === 'MENU') {
    drawMenu();
  } else if (gameState === 'INSTRUCTIONS') {
    drawInstructions();
  } else if (gameState === 'PLAY') {
    drawGame();
  } else if (gameState === 'GAMEOVER') {
    drawGameOver();
  }
}

// --- TELAS DO JOGO ---

function drawMenu() {
  fill(0, 40, 30);
  rect(50, 50, 700, 500, 15);
  
  // Título Estilizado
  textAlign(CENTER, CENTER);
  textFont('Courier New');
  textStyle(BOLD);
  textSize(45);
  fill(50, 255, 150);
  text("AGROFUTURO", width / 2, 160);
  
  textFont('sans-serif');
  textStyle(NORMAL);
  textSize(18);
  fill(200, 255, 220);
  text("Tecnologia e Sustentabilidade em Harmonia", width / 2, 210);
  
  // Botões do Menu
  drawButton(width / 2 - 100, 320, 200, 50, "INICIAR JOGO", color(0, 180, 100), color(255));
  drawButton(width / 2 - 100, 390, 200, 50, "COMO JOGAR", color(0, 120, 150), color(255));
}

function drawInstructions() {
  fill(0, 40, 30);
  rect(50, 50, 700, 500, 15);
  
  textAlign(CENTER, CENTER);
  textFont('Courier New');
  textStyle(BOLD);
  textSize(26);
  fill(50, 255, 150);
  text("DIRETRIZES DA FAZENDA VERTICAL", width / 2, 100);
  
  textAlign(LEFT, TOP);
  textFont('sans-serif');
  textStyle(NORMAL);
  textSize(15);
  fill(220, 255, 230);
  let instText = 
    "- Colete ENERGIA SOLAR clicando nos paineis superiores quando brilharem.\n\n" +
    "- Use a RECIRCULACAO DE AGUA (botao azul) para nao deixar a umidade zerar.\n\n" +
    "- Os DRONES cuidam da colheita automatizada gastando recursos.\n\n" +
    "- Venda a producao para evoluir a tecnologia do Agro Forte nacional.\n\n" +
    "- Se a AGUA ou ENERGIA chegarem a 0, o ecossistema colapsa!";
  text(instText, 100, 160, 600, 300);
  
  drawButton(width / 2 - 100, 480, 200, 40, "VOLTAR", color(150, 50, 50), color(255));
}

function drawGame() {
  updateLogic();
  
  // Cenário de fundo (Camadas da estufa)
  noStroke();
  fill(15, 50, 35);
  rect(50, 280, 700, 260, 10); // Prateleira de cultivo
  
  // Desenhar Elementos
  drawSolarPanels();
  drawCrops();
  drawDrones();
  drawHUD();
  
  // Botão de Ação: Irrigação Emergencial
  drawButton(560, 550, 200, 35, "RECIRCULAR AGUA", color(0, 100, 200), color(255));
}

function drawGameOver() {
  fill(30, 10, 10);
  rect(50, 50, 700, 500, 15);
  
  textAlign(CENTER, CENTER);
  textFont('Courier New');
  textStyle(BOLD);
  textSize(42);
  fill(255, 50, 50);
  text("ECOSSISTEMA COLAPSADO", width / 2, 200);
  
  textFont('sans-serif');
  textStyle(NORMAL);
  textSize(20);
  fill(255, 200, 200);
  text(`Sua gestao garantiu ${score} Alimentos Sustentaveis`, width / 2, 280);
  text(`Nivel Tecnologico Atingido: Nv. ${techLevel}`, width / 2, 320);
  
  drawButton(width / 2 - 100, 420, 200, 50, "TENTAR NOVAMENTE", color(0, 150, 100), color(255));
}

// --- LÓGICA DE ATUALIZAÇÃO ---

function updateLogic() {
  // Consumo natural de recursos
  if (frameCount % 60 === 0) {
    energy -= 1.5 + (techLevel * 0.2);
    water -= 2.0;
    gameTimer++;
    
    // Subir de nível tecnológico a cada 30 segundos
    if (gameTimer % 30 === 0) {
      techLevel++;
      credits += 50;
    }
  }
  
  // Carregamento dos painéis solares
  for (let panel of solarPanels) {
    if (panel.charge < panel.maxCharge) {
      panel.charge += 0.2;
    }
  }
  
  // Crescimento das plantações
  for (let crop of crops) {
    crop.timer -= 1;
    if (crop.timer <= 0) {
      if (crop.stage < 2) {
        crop.stage++;
        crop.timer = random(150, 250);
      } else {
        // Drone colhe automaticamente se houver recursos
        if (energy > 10 && water > 10) {
          crop.stage = 0;
          crop.timer = random(200, 300);
          score += 10;
          credits += 25 * techLevel;
          energy -= 5;
          water -= 4;
        }
      }
    }
  }
  
  // Movimentação dos Drones
  for (let drone of drones) {
    drone.x = lerp(drone.x, drone.targetX, 0.02);
    if (abs(drone.x - drone.targetX) < 5) {
      drone.targetX = random(100, 700);
    }
  }
  
  // Condição de Derrota
  if (energy <= 0 || water <= 0) {
    energy = max(0, energy);
    water = max(0, water);
    gameState = 'GAMEOVER';
  }
}

// --- FUNÇÕES DE RENDERIZAÇÃO DE ELEMENTOS ---

function drawHUD() {
  // Barra Superior de Status
  fill(20, 35, 30, 200);
  rect(0, 0, width, 60);
  
  textAlign(LEFT, CENTER);
  textFont('sans-serif');
  textStyle(BOLD);
  textSize(13);
  
  // Créditos
  fill(255, 215, 0);
  text(`Energia Creditos: $${credits}`, 30, 30);
  
  // Alimentos produzidos
  fill(50, 255, 150);
  text(`Alimentos: ${score}`, 210, 30);
  
  // Nível Tech
  fill(0, 230, 255);
  text(`Tech Nivel: ${techLevel}`, 360, 30);
  
  // Barras de Recursos (Energia e Água)
  textAlign(RIGHT, CENTER);
  fill(255);
  text("ENERGIA:", 520, 20);
  fill(100);
  rect(530, 12, 100, 15, 5);
  fill(255, 200, 0);
  rect(530, 12, constrain(energy, 0, 100), 15, 5);
  
  fill(255);
  text("AGUA H2O:", 520, 42);
  fill(100);
  rect(530, 34, 100, 15, 5);
  fill(0, 180, 255);
  rect(530, 34, constrain(water, 0, 100), 15, 5);
}

function drawSolarPanels() {
  for (let panel of solarPanels) {
    stroke(80);
    strokeWeight(3);
    line(panel.x + 40, panel.y, panel.x + 40, panel.y + 40);
    noStroke();
    
    fill(20, 40, 80);
    rect(panel.x, panel.y, 80, 30, 4);
    
    let alpha = map(panel.charge, 0, 100, 0, 180);
    fill(0, 255, 200, alpha);
    rect(panel.x + 2, panel.y + 2, 76, 26, 4);
    
    stroke(10, 25, 20, 100);
    strokeWeight(1);
    for(let l = 10; l < 80; l += 15) {
      line(panel.x + l, panel.y, panel.x + l, panel.y + 30);
    }
    noStroke();
  }
}

function drawCrops() {
  for (let crop of crops) {
    fill(25, 60, 45);
    rect(crop.x - 20, crop.y + 70, 120, 20, 10);
    fill(0, 255, 180, 50);
    rect(crop.x - 20, crop.y + 75, 120, 5);
    
    if (crop.stage === 0) {
      fill(139, 69, 19);
      ellipse(crop.x + 40, crop.y + 65, 10, 10);
    } else if (crop.stage === 1) {
      fill(34, 139, 34);
      ellipse(crop.x + 40, crop.y + 50, 20, 30);
      fill(50, 205, 50);
      ellipse(crop.x + 35, crop.y + 53, 15, 15);
    } else if (crop.stage === 2) {
      fill(0, 200, 100);
      ellipse(crop.x + 40, crop.y + 35, 35, 45);
      fill(100, 255, 170);
      ellipse(crop.x + 40, crop.y + 25, 20, 20);
      
      fill(255, 255, 255, sin(frameCount * 0.1) * 150 + 100);
      textSize(10);
      textFont('sans-serif');
      textStyle(BOLD);
      textAlign(CENTER);
      text("PRONTO", crop.x + 40, crop.y + 5);
    }
    
    fill(150, 200, 180);
    textSize(11);
    textFont('Courier New');
    textStyle(NORMAL);
    textAlign(CENTER);
    text(crop.type, crop.x + 40, crop.y + 105);
  }
}

function drawDrones() {
  for (let drone of drones) {
    fill(200, 220, 240);
    rect(drone.x, drone.y, 40, 12, 5);
    fill(50);
    rect(drone.x + 10, drone.y + 12, 20, 6);
    
    stroke(150);
    strokeWeight(2);
    line(drone.x - 5, drone.y + 6, drone.x, drone.y + 6);
    line(drone.x + 40, drone.y + 6, drone.x + 45, drone.y + 6);
    noStroke();
    
    fill(0, 255, 100, 30);
    triangle(drone.x + 20, drone.y + 18, drone.x - 15, drone.y + 120, drone.x + 55, drone.y + 120);
  }
}

function drawButton(x, y, w, h, label, bgCol, txtCol) {
  if (mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + h) {
    fill(red(bgCol) + 30, green(bgCol) + 30, blue(bgCol) + 30);
    cursor(HAND);
  } else {
    fill(bgCol);
  }
  
  noStroke();
  rect(x, y, w, h, 8);
  
  textAlign(CENTER, CENTER);
  textFont('sans-serif');
  textStyle(BOLD);
  textSize(13);
  fill(txtCol);
  text(label, x + w / 2, y + h / 2);
}

// --- INTERAÇÕES DO MOUSE ---

function mousePressed() {
  if (gameState === 'MENU') {
    if (mouseX > width / 2 - 100 && mouseX < width / 2 + 100 && mouseY > 320 && mouseY < 370) {
      resetGame();
      gameState = 'PLAY';
    }
    if (mouseX > width / 2 - 100 && mouseX < width / 2 + 100 && mouseY > 390 && mouseY < 440) {
      gameState = 'INSTRUCTIONS';
    }
  } 
  else if (gameState === 'INSTRUCTIONS') {
    if (mouseX > width / 2 - 100 && mouseX < width / 2 + 100 && mouseY > 480 && mouseY < 520) {
      gameState = 'MENU';
    }
  } 
  else if (gameState === 'PLAY') {
    for (let panel of solarPanels) {
      if (mouseX > panel.x && mouseX < panel.x + 80 && mouseY > panel.y && mouseY < panel.y + 30) {
        if (panel.charge > 20) {
          energy = min(100, energy + panel.charge * 0.4);
          panel.charge = 0;
          credits += 10;
        }
      }
    }
    
    if (mouseX > 560 && mouseX < 760 && mouseY > 550 && mouseY < 585) {
      if (credits >= 30) {
        water = min(100, water + 25);
        credits -= 30;
      }
    }
  } 
  else if (gameState === 'GAMEOVER') {
    if (mouseX > width / 2 - 100 && mouseX < width / 2 + 100 && mouseY > 420 && mouseY < 470) {
      resetGame();
      gameState = 'PLAY';
    }
  }
}

function resetGame() {
  score = 0;
  credits = 100;
  energy = 100;
  water = 100;
  techLevel = 1;
  gameTimer = 0;
  
  for (let crop of crops) {
    crop.stage = 0;
    crop.timer = random(100, 200);
  }
  for (let panel of solarPanels) {
    panel.charge = 0;
  }
}




