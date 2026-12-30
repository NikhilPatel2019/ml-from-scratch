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
 },
 "e3": {
  "seconds": 11.738,
  "said": "af_heart 0.92: That is not luck. Adding one more blue arrow to a recipe always moves you by the same amount, wherever you started from. So the sheet can stretch, and it can tilt, but it can never bend."
 },
 "e4": {
  "seconds": 4.503,
  "said": "af_heart 0.92: A movement like this is called linear. That is the linear, in linear algebra."
 },
 "f1": {
  "seconds": 8.888,
  "said": "af_heart 0.92: You may have been taught a different method at school. Go along a row, go down the vector, multiply in pairs, and add. Let us try it on our first point."
 },
 "f2": {
  "seconds": 6.473,
  "said": "af_heart 0.92: Top row. Two times two is four. Minus one times one is minus one. Together, that makes three."
 },
 "f3": {
  "seconds": 6.014,
  "said": "af_heart 0.92: Bottom row. Zero times two is nothing. Three times one is three. So that makes three as well."
 },
 "f4": {
  "seconds": 7.118,
  "said": "af_heart 0.92: Three across, three up. It is the same answer as before, because it is the same arithmetic, done in a different order."
 },
 "f5": {
  "seconds": 5.1,
  "said": "af_heart 0.92: So use the rows when you want to calculate. Use the columns when you want to understand."
 },
 "g1": {
  "seconds": 7.697,
  "said": "af_heart 0.92: Let us practise reading. I will show you a matrix. Look at its two columns, and picture where the arrows go, before I show you."
 },
 "g2": {
  "seconds": 1.289,
  "said": "af_heart 0.92: Here is the first one."
 },
 "g2b": {
  "seconds": 6.776,
  "said": "af_heart 0.92: The blue arrow becomes twice as long. The orange arrow stays where it was. So everything gets twice as wide."
 },
 "g3": {
  "seconds": 0.903,
  "said": "af_heart 0.92: The second one."
 },
 "g3b": {
  "seconds": 7.347,
  "said": "af_heart 0.92: This time blue stays, and orange leans over to the right. The bottom edge does not move, and the top slides sideways."
 },
 "g4": {
  "seconds": 0.87,
  "said": "af_heart 0.92: The third one."
 },
 "g4b": {
  "seconds": 4.595,
  "said": "af_heart 0.92: Blue flips over to point left, and orange stays. So this matrix is a mirror."
 },
 "g5": {
  "seconds": 0.908,
  "said": "af_heart 0.92: And the last one."
 },
 "g5b": {
  "seconds": 7.978,
  "said": "af_heart 0.92: Blue now points up. Orange now points left. Both arrows have made a quarter turn, so the whole picture has made a quarter turn."
 },
 "g6": {
  "seconds": 4.713,
  "said": "af_heart 0.92: Notice that you did not need four formulas. Each time, you read two arrows."
 },
 "i1": {
  "seconds": 6.303,
  "said": "af_heart 0.92: Now for a strange one. Blue goes two right, and one up. Orange goes one left, and half a step down."
 },
 "i2": {
  "seconds": 8.726,
  "said": "af_heart 0.92: Look at the arrows. They both lie along the same line. So every recipe you make from them stays on that line, and the whole sheet is crushed onto it."
 },
 "i3": {
  "seconds": 12.557,
  "said": "af_heart 0.92: Something has been lost here, and it is worth seeing exactly what. Take the point one right, two up. One blue takes us out along the line. Two orange bring us all the way back. We land on the origin."
 },
 "i4": {
  "seconds": 5.886,
  "said": "af_heart 0.92: But the origin also lands on the origin. Two different starting points, and one landing point."
 },
 "i5": {
  "seconds": 6.724,
  "said": "af_heart 0.92: So if I tell you that a point ended up here, you cannot tell me where it came from. No matrix can undo this one."
 },
 "i6": {
  "seconds": 6.598,
  "said": "af_heart 0.92: A matrix like this is called singular, and you can spot one from its columns. They point along the same line."
 },
 "j1": {
  "seconds": 6.308,
  "said": "af_heart 0.92: Does this only work on flat paper? Not at all. Let us add a third arrow, pointing straight up off the page."
 },
 "j2": {
  "seconds": 8.325,
  "said": "af_heart 0.92: Three arrows, so the matrix has three columns. And each arrow now needs three numbers: how far right, how far back, and how far up."
 },
 "j3": {
  "seconds": 6.073,
  "said": "af_heart 0.92: The rule has not changed. Each column says where one arrow lands, and all of space follows along."
 },
 "j4": {
  "seconds": 5.066,
  "said": "af_heart 0.92: It can go flat, too. Drop the third arrow onto the floor, and the cube goes down with it."
 },
 "j5": {
  "seconds": 5.934,
  "said": "af_heart 0.92: Now look along the floor from the side. There is no height left at all, and no matrix can bring it back."
 },
 "k1": {
  "seconds": 5.481,
  "said": "af_heart 0.92: So why does machine learning use matrices everywhere? Because data is made of arrows too."
 },
 "k2": {
  "seconds": 9.873,
  "said": "af_heart 0.92: Describe a house by its size and its age, and you have two numbers. That is one arrow, or one point on the sheet. A thousand houses are a thousand points."
 },
 "k3": {
  "seconds": 9.067,
  "said": "af_heart 0.92: A layer in a neural network moves all of those points with a matrix. Then it adds a shift, and a small bend, and passes them on to the next layer."
 },
 "k4": {
  "seconds": 14.495,
  "said": "af_heart 0.92: Nobody picks the numbers in that matrix by hand. Training means changing them a little at a time. That moves the arrows, and the points follow, until they land somewhere useful. Here, the two groups end up on two sides of a line."
 },
 "k5": {
  "seconds": 7.316,
  "said": "af_heart 0.92: When you hear that a model has billions of numbers inside it, most of them are sitting in matrices, telling arrows where to land."
 },
 "l1": {
  "seconds": 2.997,
  "said": "af_heart 0.92: Let us bring it together. There are three things to remember."
 },
 "l2": {
  "seconds": 3.144,
  "said": "af_heart 0.92: One. The columns of a matrix are where the arrows land."
 },
 "l3": {
  "seconds": 3.692,
  "said": "af_heart 0.92: Two. Every point keeps its recipe, and follows the arrows."
 },
 "l4": {
  "seconds": 5.423,
  "said": "af_heart 0.92: Three. If the arrows fall onto one line, everything goes flat, and you cannot get it back."
 },
 "l5": {
  "seconds": 8.022,
  "said": "af_heart 0.92: Here is one to take away with you. What does this matrix do? Read its columns, ask where each arrow lands, and tell me in the comments."
 },
 "l6": {
  "seconds": 10.024,
  "said": "af_heart 0.92: If you would like to write this yourself, in code, there is a free lesson linked below. And the next question is a good one: how do you undo a matrix? Thank you for watching."
 }
};
