// Receipt-style data visualisation
let jsonData;

async function setup() {
    createCanvas(400, 800);
    try {
      jsonData = await loadJSON('assets/ambiguity-test-1764849629766.json');
      console.log("✅ JSON loaded successfully!", jsonData);
  } catch (error) {
    console.error("❌ Error loading JSON:", error);
  }
}

function draw() {
    background(255);
    if (!jsonData){
        // visual instructions
        fill(0)
        textFont('Courier New');
        textSize(20);
        textAlign(CENTER)
        text('UPLOAD JSON DATA FILE', width/2, height/2);
        text(' CLICK "assets" ON THE LEFT', width/2, height/2 + 20);
        return;
    }
    drawReceipt();
}

function handleFile(file) {
  if (file.type === 'application' || file.name.endsWith('.json')) {
    loadJSON(file.data, (data) => {
      jsonData = data;
      console.log("📄 Data loaded:", data);
    });
  }
}

function drawReceipt(){
  push();

    let margin = 30;
    let lineHeight = 16;
    let y = 60;
    
    //basic styling
    textFont('Courier New');
    textSize(10);
    fill(0);
    textAlign(LEFT);

    // header only
    textSize(14);
    textAlign(CENTER);
    text('═══════════════════════', width/2, y);
    y += lineHeight;
    text('AMBIGUITY TEST', width/2, y);
    y += lineHeight;
    text('RECEIPT', width/2, y);
    y += lineHeight;
    text('═══════════════════════', width/2, y);
    y += lineHeight * 1.5;

    // Session info
    textSize(10);
    textAlign(LEFT);
    text('Date: ' + new Date(jsonData.summary.sessionDate).toLocaleString(), margin, y);
    y += lineHeight;
    text('Duration: ' + jsonData.summary.sessionDuration.toFixed(1) + 's', margin, y);
    y += lineHeight;
    text('Success: ' + (jsonData.summary.greenAchieved ? 'YES ✓' : 'NO ✗'), margin, y);
    y += lineHeight;
    if (jsonData.summary.greenAchieved) {
        text('Time to Green: ' + jsonData.summary.timeToGreen.toFixed(1) + 's', margin, y);
        y += lineHeight;
    }
    y += lineHeight/2;

    // Divider
    textAlign(CENTER);
    text('- - - - - - - - - - - - - - - -', width/2, y);
    y += lineHeight * 1.5;

    // Participant data
     textAlign(LEFT);
    textSize(12);
    text('PARTICIPANT ACTIVITY', margin, y);
    y += lineHeight * 1.2;
  
    textSize(10);

    // Participant 1 (Sliders 1 & 2)
    text('Participant 1 [S1,S2]', margin, y);
    y += lineHeight;
    let p1Changes = jsonData.summary.sliderUsage.slider1 + jsonData.summary.sliderUsage.slider2;
    text('  Changes: ' + p1Changes, margin, y);
    y += lineHeight;
    drawMiniBar(margin + 80, y - 10, p1Changes, 50);
    y += lineHeight;
    
    // Participant 2 (Sliders 3 & 4)
    text('Participant 2 [S3,S4]', margin, y);
    y += lineHeight;
    let p2Changes = jsonData.summary.sliderUsage.slider3 + jsonData.summary.sliderUsage.slider4;
    text('  Changes: ' + p2Changes, margin, y);
    y += lineHeight;
    drawMiniBar(margin + 80, y - 10, p2Changes, 50);
    y += lineHeight;
    
    // Participant 3 (Sliders 5 & 6 - DECOYS!)
    text('Participant 3 [S5,S6]', margin, y);
    y += lineHeight;
    let p3Changes = jsonData.summary.sliderUsage.slider5 + jsonData.summary.sliderUsage.slider6;
    text('  Changes: ' + p3Changes, margin, y);
    y += lineHeight;
    drawMiniBar(margin + 80, y - 10, p3Changes, 50);
    y += lineHeight ;

    // Divider
    textAlign(CENTER);
    text('- - - - - - - - - - - - - - - -', width/2, y);
    y += lineHeight * 1.5;

    // Individual slider breakdown
    textAlign(LEFT);
    textSize(11);
    text('SLIDER BREAKDOWN', margin, y);
    y += lineHeight * 1.2;

     textSize(10);
  for (let i = 1; i <= 6; i++) {
    let changes = jsonData.summary.sliderUsage['slider' + i];
    let label = 'Slider ' + i;
    
    // Add labels for what they do
    if (i === 1) label += ' (Yellow)';
    if (i === 2) label += ' (Cyan)';
    if (i === 4) label += ' (Magenta)';
    if (i === 6) label += ' (Black)';
    if (i === 3 || i === 5) label += ' (Decoy)';
    
    text(label, margin, y);
    text(changes.toString().padStart(3, ' '), margin + 180, y);
    drawMiniBar(margin + 220, y - 8, changes, 30);
    y += lineHeight;
  }
  
  // Total changes
  let totalChanges = Object.values(jsonData.summary.sliderUsage).reduce((a, b) => a + b, 0);
  textAlign(CENTER);
  text('- - - - - - - - - - - - - - - -', width/2, y);
  y += lineHeight;
  textAlign(LEFT);
  text('TOTAL CHANGES:', margin, y);
  textAlign(RIGHT);
  text(totalChanges, width - margin, y);
  y += lineHeight * 1.5;
  
  // Data points
  textAlign(LEFT);
  text('Data Points Logged:', margin, y);
  textAlign(RIGHT);
  text(jsonData.summary.totalDataPoints, width - margin, y);
  y += lineHeight * 2;
  
  // Footer
  textAlign(CENTER);
  text('═══════════════════════', width/2, y);
  y += lineHeight;
  textSize(9);
  text('Thank you for participating!', width/2, y);
  y += lineHeight*0.75;
  text('in our situational ambiguity', width/2, y);
  y += lineHeight*0.75;
  text('research project <<33', width/2, y);
  
  pop();

  // Draw resulting color block at bottom
  if (jsonData.detailedLog.length > 0) {
    let lastEntry = jsonData.detailedLog[jsonData.detailedLog.length - 1];
    let col = lastEntry.resultingColor;
    fill(col.r, col.g, col.b);
    noStroke();
    rect(0, height - 80, width, 80);

 // Color label
    fill(col.r + col.g + col.b > 380 ? 0 : 255); // Black or white text depending on brightness
    textAlign(CENTER);
    textSize(10);
    textFont('Courier New');
    text('FINAL COLOR', width/2, height - 50);
    text('RGB(' + col.r + ',' + col.g + ',' + col.b + ')', width/2, height - 35);
  }
}

function drawMiniBar(x, y, value, maxValue) {
  // Draw simple bar chart
  let barWidth = map(value, 0, maxValue, 0, 80);
  push();
  noStroke();
  fill(0);
  rect(x, y, barWidth, 8);
  pop();
}