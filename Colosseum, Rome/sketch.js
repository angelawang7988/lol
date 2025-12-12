let img;
let panes = [];

function preload() {
  // Ensure your file is named 'R.jpg'
  img = loadImage('R.jpg');
}

function setup() {
  // --- 1. FIT IMAGE TO SCREEN ---
  let scaleFactor = 1;
  
  if (img.width > windowWidth) {
    scaleFactor = windowWidth / img.width;
  }
  if (img.height * scaleFactor > windowHeight) {
    scaleFactor = windowHeight / img.height;
  }
  
  let newW = floor(img.width * scaleFactor);
  let newH = floor(img.height * scaleFactor);
  
  img.resize(newW, newH);
  createCanvas(newW, newH);
  noStroke();
  
  makePanes();
}

function makePanes() {
  panes = [];
  
  let x = 0;
  while (x < width) {
    let w = random(width * 0.15, width * 0.12);
    if (x + w > width) w = width - x;
    
    panes.push(new GlassPane(x, w));
    x += w;
  }
}

function draw() {
  // --- 2. BACKGROUND (Original Image) ---
  // We must reset tint to full opacity (255) for the background
  tint(255); 
  image(img, 0, 0);

  // --- 3. MOUSE INTERACTION ---
  // Map mouseX: 
  // Left (0) = 1.0 (Fully Visible Distortion)
  // Right (width) = 0.0 (Invisible Distortion -> Shows Background)
  let amt = map(mouseX, 0, width, 1, 0);
  amt = constrain(amt, 0, 1);
  
  // Only draw the heavy glass loop if it is somewhat visible
  if (amt > 0.01) {
    // Apply transparency to the glass layer
    tint(255, 255 * amt); 
    
    for (let p of panes) {
      p.render();
    }
  }
}

class GlassPane {
  constructor(x, w) {
    this.x = x;
    this.w = w;
    
    // Wavy properties
    this.shapeFreq = random(0.02, 0.03); 
    this.shapeAmp = random(-width * 0.03, width * 0.03); 
    
    // Reflection properties
    this.shear = random(-0.5, 0.5);       
    this.waveFreq = random(0.01, 0.03);   
    this.waveAmp = random(10, 30);        
    this.zoom = random(0.75, 1.15);        
  }
  
  render() {
    // Slices for the wavy effect
    let sliceHeight = floor(height / 100); 
    if (sliceHeight < 2) sliceHeight = 2; 
    
    // Overlap to hide gaps
    let overlap = width * 0.1; 
    let drawW = this.w + overlap;

    for (let y = 0; y < height; y += sliceHeight) {
      
      // A. Destination X (Wavy Shape)
      let xOffset = sin(y * this.shapeFreq) * this.shapeAmp;
      let dx = this.x + xOffset;
      
      // B. Source Y (Reflection)
      let distortion = (this.x * this.shear) + (sin(y * this.waveFreq) * this.waveAmp);
      let sy = (y * this.zoom) + distortion;
      
      // C. Wrap around
      sy = (sy + img.height * 10) % img.height;
      
      // D. Draw the Slice
      let h = sliceHeight;
      if (y + h > height) h = height - y;
      
      // --- FIXING THE INTERACTION ---
      // We convert to integers to keep p5 happy
      let sx_i = Math.floor(this.x);
      let sy_i = Math.floor(sy);
      let dw_i = Math.floor(drawW);
      let dh_i = Math.floor(h);
      let dx_i = Math.floor(dx);
      let dy_i = Math.floor(y);

      // CRITICAL CHANGE: 
      // Replaced copy() with image().
      // image() respects the tint() transparency, allowing the fade to work.
      // Note: image() parameter order is (img, dx, dy, dw, dh, sx, sy, sw, sh)
      
      image(img, dx_i, dy_i, dw_i, dh_i, sx_i, sy_i, dw_i, dh_i);
    }
  }
}

