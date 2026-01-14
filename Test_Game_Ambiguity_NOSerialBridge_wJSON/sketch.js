// Slider values
let slider1, slider2, slider3, slider4, slider5, slider6;

// Data logging
let dataLog = [];
let lastLogTime = 0;
let logInterval = 500; // Log every 500ms (half second)
let sessionStartTime;
let previousValues = [50, 50, 50, 50, 50, 50]; // Track previous slider values

// Success tracking
let greenAchieved = false;
let greenAchievedTime = null;

function setup() {
  createCanvas(windowWidth, windowHeight);

  sessionStartTime = millis();
  
  // Create 6 sliders in bottom right corner
  let sliderX = width - 150;
  let sliderY = height - 200;
  let sliderSpacing = 25;
  
  //yellow
  slider1 = createSlider(0, 100, 50);
  slider1.position(sliderX, sliderY);
  slider1.style('width', '120px');
  
  //cyan
  slider2 = createSlider(0, 100, 50);
  slider2.position(sliderX, sliderY + sliderSpacing);
  slider2.style('width', '120px');
  
  //decoy
  slider3 = createSlider(0, 100, 50);
  slider3.position(sliderX, sliderY + sliderSpacing * 2);
  slider3.style('width', '120px');
  
  //magenta
  slider4 = createSlider(0, 100, 50);
  slider4.position(sliderX, sliderY + sliderSpacing * 3);
  slider4.style('width', '120px');
  
  //darkness
  slider5 = createSlider(0, 100, 50);
  slider5.position(sliderX, sliderY + sliderSpacing * 4);
  slider5.style('width', '120px');
  
  //decoy
  slider6 = createSlider(0, 100, 50);
  slider6.position(sliderX, sliderY + sliderSpacing * 5);
  slider6.style('width', '120px');

  // Create download button (small, top right)
  let downloadBtn = createButton('Save Data');
  downloadBtn.position(width - 100, 20);
  downloadBtn.mousePressed(downloadData);
  downloadBtn.style('padding', '5px 10px');
  downloadBtn.style('font-size', '12px');

}

function draw() {
  // Get slider values
  let s1 = slider1.value(); // Cyan (removes red)
  let s2 = slider2.value(); // Magenta (removes green) - KEY ONE!
  let s3 = slider3.value(); // Yellow (removes blue)
  let s4 = slider4.value(); // Black (darkens)
  let s5 = slider5.value(); // DECOY - does nothing
  let s6 = slider6.value(); // DECOY - does nothing

  let currentValues = [s1, s2, s3, s4, s5, s6];

  // Log data every half second
  if (millis() - lastLogTime >= logInterval) {
    logData(currentValues);
    lastLogTime = millis();
  }
  
  // Calculate color using CMYK-inspired subtractive model
  let r = 255;
  let g = 255;
  let b = 255;
  
  // Slider 1: Yellow - removes blue
  b = b * (1 - s1 / 100);
  
  // Slider 2: Cyan - removes red
  r = r * (1 - s2 / 100);
  
  // Slider 4: Magenta - removes green
  g = g * (1 - s4 / 100);
  
  // Slider 6: Black - darkens everything
  let darkenFactor = 1 - (s6 / 100);
  r = r * darkenFactor;
  g = g * darkenFactor;
  b = b * darkenFactor;
  
  // Sliders 3 & 5 do NOTHING!
  
  // Set background color
  background(r, g, b);
  
  // Check if green
  let isGreen = (g > 100 && g > r * 1.5 && g > b * 1.5);
  
  if (isGreen && !greenAchieved){
    greenAchieved = true;
    greenAchievedTime = millis() - sessionStartTime;
    console.log("🎉 GREEN ACHIEVED! Time:", greenAchievedTime / 1000, "seconds")
  }
  
  if (isGreen){
    // Subtle success indicator
    push();
    fill(255, 255, 255, 80);
    noStroke();
    textSize(200);
    textAlign(CENTER, CENTER);
    text('✓', width/2, height/2);
    pop();
  }

  push();
  fill(255, 255, 255, 150);
  noStroke();
  textSize(12);
  textAlign(LEFT, RIGHT);
  text('Data points: '+ dataLog.length, 10 ,10);
  if (greenAchieved){
    text("✓ Green achieved at: "+ (greenAchievedTime/1000).toFixed(1) + "s", 10, 25)
  }
  pop()
}

function logData(currentValues) {
  // which sliders have been changed
  let slidersChanged = [];
  for (let i = 0; i < 6; i++){
    if (currentValues[i] !== previousValues[i]){
        slidersChanged.push(i + 1);
    }
  }

  let entry = {
    timestamp: millis() - sessionStartTime,
    timeSeconds: (millis() - sessionStartTime)/ 1000,
    slider1: currentValues[0],
    slider2: currentValues[1],
    slider3: currentValues[2],
    slider4: currentValues[3],
    slider5: currentValues[4],
    slider6: currentValues[5],
    slidersChanged: slidersChanged, // Which sliders were moved
    greenAchieved: greenAchieved,

    resultingColor: {
      r: Math.round(255 * (1 - currentValues[1]/100) * (1 - currentValues[5]/100)),
      g: Math.round(255 * (1 - currentValues[3]/100) * (1 - currentValues[5]/100)),
      b: Math.round(255 * (1 - currentValues[0]/100) * (1 - currentValues[5]/100))
    }
  };

  dataLog.push(entry);
  previousValues = [...currentValues];

  // Console log when sliders change (for debugging)
  if (slidersChanged.length > 0) {
    console.log("Sliders changed:", slidersChanged, "Values:", currentValues);
  }
}

function downloadData() {
  // Create summary metadata
  let summary = {
    sessionDuration: (millis() - sessionStartTime) / 1000, // in seconds
    totalDataPoints: dataLog.length,
    greenAchieved: greenAchieved,
    timeToGreen: greenAchieved ? greenAchievedTime / 1000 : null,

    // Calculate slider usage statistics
    sliderUsage: calculateSliderUsage(),
    
    // Session info
    sessionDate: new Date().toISOString(),
    sessionStartTime: sessionStartTime
  };
   
  let exportData ={
    summary: summary,
    detailedLog: dataLog
  };

  // Convert to JSON
  let json = JSON.stringify(exportData, null, 2);
  
  // Create download
  let blob = new Blob([json], {type: 'application/json'});
  let url = URL.createObjectURL(blob);
  let a = document.createElement('a');
  a.href = url;
  a.download = 'ambiguity-test-' + Date.now() + '.json';
  a.click();
  
  console.log("📥 Data downloaded!");
  console.log("Summary:", summary);

}


function calculateSliderUsage() {
  // Count how many times each slider was changed
  let usage = {
    slider1: 0,
    slider2: 0,
    slider3: 0,
    slider4: 0,
    slider5: 0,
    slider6: 0
  };
  
  for (let entry of dataLog) {
    for (let sliderNum of entry.slidersChanged) {
      usage['slider' + sliderNum]++;
    }
  }
  
  return usage;
}


function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  
  // Reposition sliders
  let sliderX = width - 150;
  let sliderY = height - 200;
  let sliderSpacing = 25;
  
  slider1.position(sliderX, sliderY);
  slider2.position(sliderX, sliderY + sliderSpacing);
  slider3.position(sliderX, sliderY + sliderSpacing * 2);
  slider4.position(sliderX, sliderY + sliderSpacing * 3);
  slider5.position(sliderX, sliderY + sliderSpacing * 4);
  slider6.position(sliderX, sliderY + sliderSpacing * 5);
}