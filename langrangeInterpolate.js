const fs = require('fs');

// Read the JSON file
let rawData = fs.readFileSync('data2.json', 'utf8');
let data = JSON.parse(rawData);

// Get the points from JSON
let points = [];
for (let key in data) {
    if (key !== "keys") {
        let point = data[key];
        let x = parseInt(key);
        let base = parseInt(point.base);
        let encodedValue = point.value;
        
        // Convert from the given base to decimal
        let y = parseInt(encodedValue, base);
        
        points.push({x, y});
        console.log("Point: x=" + x + ", y=" + y + " (from base " + base + ": " + encodedValue + ")");
    }
}

// Sort points by x
points.sort((a, b) => a.x - b.x);

// Do Lagrange interpolation to find coefficients
let n = points.length;
let coefficients = new Array(n).fill(0);

for (let i = 0; i < n; i++) {
    let term = [1];
    let denominator = 1;
    
    // Build the (x - x_j) product for j ≠ i
    for (let j = 0; j < n; j++) {
        if (j !== i) {
            // Multiply by (x - x_j)
            let newTerm = new Array(term.length + 1).fill(0);
            for (let k = 0; k < term.length; k++) {
                newTerm[k] += term[k] * (-points[j].x); // Multiply by -x_j
                newTerm[k + 1] += term[k] * 1;          // Multiply by x
            }
            term = newTerm;
            denominator *= (points[i].x - points[j].x);
        }
    }
    
    // Scale by y_i/denominator
    let scale = points[i].y / denominator;
    for (let k = 0; k < term.length; k++) {
        coefficients[k] += term[k] * scale;
    }
}

// Print the results
console.log("\nCoefficients:");
for (let i = 0; i < coefficients.length; i++) {
    console.log("x^" + i + ": " + coefficients[i].toFixed(4));
}

// The constant term c is the first coefficient (x^0)
let c = coefficients[0];
console.log("\nThe secret constant c is: " + c.toFixed(4));

// Quick check
console.log("\nChecking if polynomial matches points:");
for (let point of points) {
    let result = 0;
    for (let i = 0; i < coefficients.length; i++) {
        result += coefficients[i] * Math.pow(point.x, i);
    }
    console.log("P(" + point.x + ") = " + result.toFixed(2) + " (should be " + point.y + ")");
}