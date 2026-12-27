/* Written by voice.py: how long each line takes to say. */
var TIMING = {
 "h1": {
  "seconds": 2.486,
  "said": "af_heart 0.92: Here is a picture. And here are four numbers."
 },
 "h2": {
  "seconds": 2.739,
  "said": "af_heart 0.92: Change one of the numbers, and the picture stretches."
 },
 "h3": {
  "seconds": 5.507,
  "said": "af_heart 0.92: Change them again, and it leans over. Or it turns. Or it gets crushed flat, onto a line."
 },
 "h4": {
  "seconds": 4.414,
  "said": "af_heart 0.92: This little grid of numbers is called a matrix, and it is doing all of that."
 },
 "h5": {
  "seconds": 5.955,
  "said": "af_heart 0.92: By the end of this video, you will be able to look at a matrix and see what it does, before you calculate anything."
 },
 "h6": {
  "seconds": 5.309,
  "said": "af_heart 0.92: You do not need to remember any maths for this. We will build it up from one idea: an arrow."
 },
 "a1": {
  "seconds": 7.333,
  "said": "af_heart 0.92: Start with a flat sheet of squared paper. Mark one point on it, and call it the origin. Every arrow will start from there."
 },
 "a2": {
  "seconds": 6.366,
  "said": "af_heart 0.92: An arrow is an instruction for how to move. This one says: go three steps right, and then two steps up."
 },
 "a3": {
  "seconds": 7.04,
  "said": "af_heart 0.92: We write that as two numbers, one above the other. The top number is how far right. The bottom number is how far up."
 },
 "a4": {
  "seconds": 6.167,
  "said": "af_heart 0.92: A minus sign means go the other way. So with minus one on top, we go one step left instead."
 },
 "a5": {
  "seconds": 5.551,
  "said": "af_heart 0.92: A list of numbers that you can read as a movement is called a vector. That is all the word means."
 },
 "b1": {
  "seconds": 7.48,
  "said": "af_heart 0.92: Now look at two very plain arrows. One step right. And one step up. Let us call them the blue arrow and the orange arrow."
 },
 "b2": {
  "seconds": 6.877,
  "said": "af_heart 0.92: Their proper name is the basis vectors, and here is why they matter. With these two, you can build any arrow you like."
 },
 "b3": {
  "seconds": 7.668,
  "said": "af_heart 0.92: Take our first arrow again: three right, two up. That is three copies of the blue arrow, and then two copies of the orange one."
 },
 "b4": {
  "seconds": 5.741,
  "said": "af_heart 0.92: So those two numbers are really a recipe. Three of the blue arrow, plus two of the orange arrow."
 },
 "b5": {
  "seconds": 9.298,
  "said": "af_heart 0.92: Every point on the sheet has its own recipe, and every recipe uses the same two arrows. Hold on to that thought. Everything else follows from it."
 },
 "c1": {
  "seconds": 7.469,
  "said": "af_heart 0.92: Here is the question that makes matrices easy. What happens if we pick up those two arrows, and put them down somewhere else?"
 },
 "c2": {
  "seconds": 3.527,
  "said": "af_heart 0.92: Let us send the blue arrow to a new place: two right, and none up."
 },
 "c3": {
  "seconds": 3.492,
  "said": "af_heart 0.92: And let us send the orange arrow here: one left, and three up."
 },
 "c4": {
  "seconds": 4.815,
  "said": "af_heart 0.92: Now, how would you tell a friend what we did? You would write down where each arrow landed."
 },
 "c5": {
  "seconds": 8.084,
  "said": "af_heart 0.92: Blue landed two right, none up. That goes in the first column. Orange landed one left, three up. That goes in the second column."
 },
 "c6": {
  "seconds": 4.623,
  "said": "af_heart 0.92: And that is a matrix. You can read it as a note that says where two arrows went."
 },
 "c7": {
  "seconds": 9.06,
  "said": "af_heart 0.92: So when you meet a matrix, read it in columns. The first column is where the blue arrow lands. The second column is where the orange arrow lands."
 },
 "d1": {
  "seconds": 4.415,
  "said": "af_heart 0.92: Now for the useful part. We moved two arrows. Where does everything else go?"
 },
 "d2": {
  "seconds": 7.403,
  "said": "af_heart 0.92: Take the point two right and one up. Before we move anything, its recipe is two blue arrows, plus one orange arrow."
 },
 "d3": {
  "seconds": 9.087,
  "said": "af_heart 0.92: Now watch what happens when the arrows move. The recipe does not change. It is still two blue, plus one orange. Only the arrows are different."
 },
 "d4": {
  "seconds": 4.7,
  "said": "af_heart 0.92: So let us work it out. Two of the new blue arrow: that takes us four steps right."
 },
 "d5": {
  "seconds": 5.18,
  "said": "af_heart 0.92: One of the new orange arrow: that takes us one step back to the left, and three steps up."
 },
 "d6": {
  "seconds": 6.179,
  "said": "af_heart 0.92: Put them together. Four, take away one, is three across. And three up. So that is where our point lands."
 },
 "d7": {
  "seconds": 5.327,
  "said": "af_heart 0.92: This is what it means to multiply a matrix by a vector. Same recipe, new arrows."
 },
 "d8": {
  "seconds": 6.589,
  "said": "af_heart 0.92: Your turn. Take the point three right and one up. Where does this matrix send it? Pause the video, and work it out."
 },
 "d9": {
  "seconds": 9.002,
  "said": "af_heart 0.92: Three of the new blue arrow is six steps right. One of the new orange arrow is one step back, and three up. So it lands five across, and three up."
 },
 "d10": {
  "seconds": 4.983,
  "said": "af_heart 0.92: If you got that, you can multiply a matrix by a vector. There is nothing more to it."
 },
 "e1": {
  "seconds": 6.443,
  "said": "af_heart 0.92: We did one point at a time. Now let us see every point at once. Watch the whole sheet follow the two arrows."
 },
 "e2": {
  "seconds": 11.079,
  "said": "af_heart 0.92: Notice what stayed the same. Straight lines are still straight. Lines that ran side by side still do. The gaps between them are still even. And the origin has not moved."
 }
};
