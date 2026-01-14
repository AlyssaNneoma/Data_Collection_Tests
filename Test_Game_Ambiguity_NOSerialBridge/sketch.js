// Slider values
let slider1, slider2, slider3, slider4, slider5, slider6;

function setup() {
  createCanvas(windowWidth, windowHeight);
  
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
}

function draw() {
  // Get slider values
  let s1 = slider1.value(); // Cyan (removes red)
  let s2 = slider2.value(); // Magenta (removes green) - KEY ONE!
  let s3 = slider3.value(); // Yellow (removes blue)
  let s4 = slider4.value(); // Black (darkens)
  let s5 = slider5.value(); // DECOY - does nothing
  let s6 = slider6.value(); // DECOY - does nothing
  
  // Calculate color using CMYK-inspired subtractive model
  let r = 255;
  let g = 255;
  let b = 255;
  
  // Slider 3: Yellow - removes blue
  b = b * (1 - s1 / 100);
  
  // Slider 1: Cyan - removes red
  r = r * (1 - s2 / 100);
  
  // Slider 2: Magenta - removes green
  g = g * (1 - s4 / 100);
  
  
  
  // Slider 4: Black - darkens everything
  let darkenFactor = 1 - (s6 / 100);
  r = r * darkenFactor;
  g = g * darkenFactor;
  b = b * darkenFactor;
  
  // Sliders 3 & 5 do NOTHING!
  
  // Set background color
  background(r, g, b);
  
  // Check if green (green channel highest and significantly higher than others)
  if (g > 100 && g > r * 1.5 && g > b * 1.5) {
    // Subtle success indicator
    push();
    fill(255, 255, 255, 80);
    noStroke();
    textSize(200);
    textAlign(CENTER, CENTER);
    text('✓', width/2, height/2);
    pop();
  }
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