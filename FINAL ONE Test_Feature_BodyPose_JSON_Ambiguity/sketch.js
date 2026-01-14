let video;
let bodyPose;
let poses = [];
let movementData = [];
let isRecording = false;
let startTime;

async function setup() {
  createCanvas(640, 480);
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();
  
  // Create UI buttons
  createButton('Start Recording').position(250, 800).mousePressed(startRecording);
  createButton('Stop Recording').position(400, 800).mousePressed(stopRecording);
  createButton('Download JSON').position(550, 800).mousePressed(downloadJSON);
  createButton('Clear Data').position(700, 800).mousePressed(clearData);
  
  // Initialize bodyPose with AWAIT (p5.js 2.0 style)
  bodyPose = await ml5.bodyPose({modelType: "MULTIPOSE_LIGHTNING"});
  console.log("BodyPose model loaded!");
  
  // Start continuous detection
  bodyPose.detectStart(video, gotPoses);
}

function gotPoses(results) {
  poses = results;
  
  // Record data if recording is active
  if (isRecording && poses.length > 0) {
    let timestamp = millis() - startTime;
    let frame = {
      timestamp: timestamp,
      frameCount: frameCount,
      people: []
    };
    
    // Track up to 3 people
    for (let i = 0; i < Math.min(poses.length, 3); i++) {
      let person = {
        personId: i,
        keypoints: []
      };
      
      // Save all keypoints
      for (let kp of poses[i].keypoints) {
        person.keypoints.push({
          name: kp.name || `keypoint_${person.keypoints.length}`,
          x: kp.x,
          y: kp.y,
          confidence: kp.confidence
        });
      }
      
      frame.people.push(person);
    }
    
    movementData.push(frame);
  }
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
  
  // Display recording status
  noStroke();
  if (isRecording) {
    fill(255, 0, 0);
    circle(20, 20, 20);
    fill(255);
    textSize(16);
    text(`Recording... Frames: ${movementData.length}`, 50, 25);
  } else {
    fill(255);
    textSize(16);
    text(`Ready. Frames captured: ${movementData.length}`, 20, 25);
  }
  
  // Display people count
  fill(255);
  text(`People detected: ${Math.min(poses.length, 3)}`, 20, 50);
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

function startRecording() {
  isRecording = true;
  startTime = millis();
  movementData = [];
  console.log("Recording started!");
}

function stopRecording() {
  isRecording = false;
  console.log(`Recording stopped! Captured ${movementData.length} frames`);
}

function downloadJSON() {
  if (movementData.length === 0) {
    alert("No data to download! Record some movement first.");
    return;
  }
  
  // Organize data by person ID
  let organizedData = {
    metadata: {
      totalFrames: movementData.length,
      duration: movementData[movementData.length - 1].timestamp,
      recordingDate: new Date().toISOString(),
      maxPeopleTracked: 3
    },
    people: {}
  };
  
  // Initialize person arrays
  for (let i = 0; i < 3; i++) {
    organizedData.people[`person_${i}`] = {
      personId: i,
      frames: [],
      totalFramesAppeared: 0
    };
  }
  
  // Organize frames by person
  for (let frame of movementData) {
    let combinedFrame = {
      timestamp: frame.timestamp,
      frameCount: frame.frameCount,
      peopleInFrame: frame.people.length,
      people: {}
    };
    
    // Add each person's data to their respective array
    for (let person of frame.people) {
      let personKey = `person_${person.personId}`;
      organizedData.people[personKey].frames.push({
        timestamp: frame.timestamp,
        frameCount: frame.frameCount,
        keypoints: person.keypoints
      });
      organizedData.people[personKey].totalFramesAppeared++;
      
      // Add to combined frame data
      combinedFrame.people[personKey] = {
        present: true,
        keypointCount: person.keypoints.length
      };
    }
    
    // Mark absent people in combined frame
    for (let i = 0; i < 3; i++) {
      let personKey = `person_${i}`;
      if (!combinedFrame.people[personKey]) {
        combinedFrame.people[personKey] = {
          present: false
        };
      }
    }
    
    // Add combined frame info
    if (!organizedData.combinedFrames) {
      organizedData.combinedFrames = [];
    }
    organizedData.combinedFrames.push(combinedFrame);
  }
  
  // Calculate summary statistics
  organizedData.summary = {
    person_0: {
      totalAppearances: organizedData.people.person_0.totalFramesAppeared,
      percentagePresent: (organizedData.people.person_0.totalFramesAppeared / movementData.length * 100).toFixed(2) + "%"
    },
    person_1: {
      totalAppearances: organizedData.people.person_1.totalFramesAppeared,
      percentagePresent: (organizedData.people.person_1.totalFramesAppeared / movementData.length * 100).toFixed(2) + "%"
    },
    person_2: {
      totalAppearances: organizedData.people.person_2.totalFramesAppeared,
      percentagePresent: (organizedData.people.person_2.totalFramesAppeared / movementData.length * 100).toFixed(2) + "%"
    }
  };
  
  // Create downloadable JSON file
  let filename = `pose_tracking_${year()}-${month()}-${day()}_${hour()}-${minute()}-${second()}.json`;
  saveJSON(organizedData, filename);
  console.log(`Downloaded ${filename}`);
}

function clearData() {
  movementData = [];
  isRecording = false;
  console.log("Data cleared!");
}