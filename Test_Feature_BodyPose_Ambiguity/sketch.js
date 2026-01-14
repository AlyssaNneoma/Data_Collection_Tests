let video;
let bodyPose;
let poses = [];

async function setup() {
  createCanvas(640, 480);
  
  // Create video capture
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();
  
  // Load bodyPose model with await (p5.js 2.0 style)
  bodyPose = await ml5.bodyPose({modelType: "MULTIPOSE_LIGHTNING"});
  
  console.log("BodyPose model loaded!");
  
  // Start detecting poses
  bodyPose.detectStart(video, gotPoses);
}

function gotPoses(results) {
  poses = results;
}

function draw() {
  background(220);
  
  // Draw flipped video
  push();
  translate(width, 0);
  scale(-1, 1);
  image(video, 0, 0, width, height);
  pop();
  
  // Draw poses for up to 3 people
  let colors = [
    [255, 0, 0],    // Person 1: Red
    [0, 255, 0],    // Person 2: Green
    [0, 0, 255]     // Person 3: Blue
  ];
  
  // Apply flip transformation for skeleton drawing
  push();
  translate(width, 0);
  scale(-1, 1);
  
  for (let i = 0; i < Math.min(poses.length, 3); i++) {
    let pose = poses[i];
    
    // Draw skeleton
    drawSkeleton(pose, colors[i]);
    
    // Draw keypoints
    fill(colors[i][0], colors[i][1], colors[i][2]);
    noStroke();
    for (let kp of pose.keypoints) {
      if (kp.confidence > 0.3) {
        circle(kp.x, kp.y, 10);
      }
    }
    
    // Label person
    if (pose.keypoints[0] && pose.keypoints[0].confidence > 0.3) {
      fill(255);
      stroke(0);
      strokeWeight(2);
      textSize(16);
      // Flip text back so it's readable
      push();
      translate(pose.keypoints[0].x, pose.keypoints[0].y - 20);
      scale(-1, 1);
      text(`Person ${i + 1}`, -30, 0);
      pop();
    }
  }
  
  pop();
  
  // Display people count (outside the flip transformation)
  fill(255);
  noStroke();
  textSize(16);
  text(`People detected: ${Math.min(poses.length, 3)}`, 20, 25);
}

function drawSkeleton(pose, color) {
  // Define connections between keypoints
  let connections = [
    [0, 1], [0, 2], [1, 3], [2, 4], // Face
    [5, 6], [5, 7], [7, 9], [6, 8], [8, 10], // Arms
    [5, 11], [6, 12], [11, 12], // Torso
    [11, 13], [13, 15], [12, 14], [14, 16] // Legs
  ];
  
  stroke(color[0], color[1], color[2]);
  strokeWeight(2);
  
  for (let connection of connections) {
    let kp1 = pose.keypoints[connection[0]];
    let kp2 = pose.keypoints[connection[1]];
    
    if (kp1 && kp2 && kp1.confidence > 0.3 && kp2.confidence > 0.3) {
      line(kp1.x, kp1.y, kp2.x, kp2.y);
    }
  }
}