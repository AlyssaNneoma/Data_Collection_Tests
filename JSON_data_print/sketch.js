let myData;

async function setup() {
    createCanvas(800, 600);
    myData = await loadJSON("assets/flower-data.json");
    //print all my data
    console.log(myData);

    //print all the flowers
    console.log(myData.flowers);
}

function draw() {
    background(220);

    //try to display the flower names using text()
    let flowerOne = console.log(myData.flowers[0].name);
    let flowerTwo = console.log(myData.flowers[1].name);

    textSize(20)
    text(myData.flowers[1].name, 20 , 20 )
    //try to find the colour of the Rose and use the values to change the text colour
    console.log(myData.flowers[1].r);
    console.log(myData.flowers[1].g);
    console.log(myData.flowers[1].b);
    fill(myData.flowers[1].r, myData.flowers[1].g,myData.flowers[1].b);
    //text("Rose Colour", 50, 50);

    //try to find the tullip x and y values and use them to draw a circle

}
