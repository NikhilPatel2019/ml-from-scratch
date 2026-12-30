/* Written by voice.py: how long each line takes to say. */
var TIMING = {
 "s1": {
  "seconds": 5.94,
  "said": "af_heart 0.92: This video shows the answers. So first, a question. Have you written your own seven programs yet?"
 },
 "s2": {
  "seconds": 6.424,
  "said": "af_heart 0.92: If you have, good. Open them beside this video, and compare. Yours may look different, and still be right."
 },
 "s3": {
  "seconds": 11.255,
  "said": "af_heart 0.92: If you are stuck on one, go to its chapter. Each one starts with the sum by hand, before there is any code. Watch that part, stop, and try again. Often, that is all you need."
 },
 "s4": {
  "seconds": 8.777,
  "said": "af_heart 0.92: You know the maths, from the vector video. And you know the Python, from the list at the end of it. So here, we only look at how one turns into the other."
 },
 "a1": {
  "seconds": 9.473,
  "said": "af_heart 0.92: The first program takes two lists, and gives back one number. The dot product. Take two lists that you know. You, two and one. And Maya, three and one."
 },
 "a2": {
  "seconds": 5.64,
  "said": "af_heart 0.92: By hand, two times three is six. One times one is one. And six and one make seven."
 },
 "a3": {
  "seconds": 16.367,
  "said": "af_heart 0.92: Now do it again slowly, and watch what you do. You begin with a total of zero. At the first place, you multiply, and the total becomes six. At the second place, you multiply, and the total becomes seven. No places are left, so you read out the total."
 },
 "a4": {
  "seconds": 12.699,
  "said": "af_heart 0.92: That gives you three steps. Start the total at zero. At every place, multiply, and add that to the total. And at the end, give the total back. If you have not written this one yet, stop here, and try it."
 },
 "a5": {
  "seconds": 9.462,
  "said": "af_heart 0.92: Here are the same three steps, as code. The total starts at zero. The loop goes through every place, and adds. And at the end, the total is given back."
 },
 "a6": {
  "seconds": 12.691,
  "said": "af_heart 0.92: One thing to notice. In a book, the first place is number one. In Python, it is number zero. So eigh one, in the book, is eigh zero here. The number is the same. Only its address has changed."
 },
 "a7": {
  "seconds": 11.633,
  "said": "af_heart 0.92: Now follow the numbers. At place zero, two times three is six, so the total is six. At place one, one times one is one, so the total is seven. And seven comes back."
 },
 "a8": {
  "seconds": 9.091,
  "said": "af_heart 0.92: This is also what the big sigma was telling you. Which places to go through, what to add each time, and one total at the end. A sigma is a loop."
 },
 "a9": {
  "seconds": 13.746,
  "said": "af_heart 0.92: Now, two lists that do not match. If one of them has an extra number, that number has no partner, and there is no answer. So the lengths are compared first, before any sum. And if they differ, the program raises an error."
 },
 "a10": {
  "seconds": 14.253,
  "said": "af_heart 0.92: Here is what happens without that check. One and two, with, one, two, three. The loop goes through two places, and answers five. The three was never used, and nobody told you. A wrong answer that looks right is worse than an error."
 },
 "a11": {
  "seconds": 11.855,
  "said": "af_heart 0.92: And this is a very common mistake. The last line is written a little too far in. Now it belongs to the loop, so the program answers after the first place. You get six, and not seven."
 },
 "a12": {
  "seconds": 11.919,
  "said": "af_heart 0.92: The test gives it, one, two, three, with, four, five, six. Four, and ten, and eighteen, make thirty-two. Then it hands over two lists that do not match, and waits for an error. It passes."
 },
 "b1": {
  "seconds": 9.876,
  "said": "af_heart 0.92: The second program is the same sum, with Num pie, and without a loop. A dot product has two halves. Multiply place by place, and then add it all up."
 },
 "b2": {
  "seconds": 13.733,
  "said": "af_heart 0.92: With arrays, eigh times bee does the first half, for every place at once. Six, and one. And the second half makes seven. If you have not written this one yet, stop here, and look for something in Num pie that does both halves."
 },
 "b3": {
  "seconds": 11.896,
  "said": "af_heart 0.92: Here it is. Num pie has both halves in one, and it is called dot. You and Maya go in, and seven comes out. The float around it turns Num pie's kind of number into an ordinary one."
 },
 "b4": {
  "seconds": 10.979,
  "said": "af_heart 0.92: It is not the only right answer. You can multiply, and then use Num pie's sum. Or you can use the at sign, which means the same for two vectors. All three give seven."
 },
 "b5": {
  "seconds": 10.862,
  "said": "af_heart 0.92: The mistake here is to stop after the first half. Then you get a list. Six, and one. But a dot product is always one number. So if you see a list, you still have to add."
 },
 "b6": {
  "seconds": 13.914,
  "said": "af_heart 0.92: Then why write the first one at all? Because now you know what is inside the second. Num pie does the same multiplying and adding, only much faster. With two million numbers, it is usually more than a hundred times faster."
 },
 "b7": {
  "seconds": 8.861,
  "said": "af_heart 0.92: The test asks for thirty-two again. Then it tries two lists of a hundred random numbers, and checks that you did not write a loop. It passes."
 },
 "c1": {
  "seconds": 8.603,
  "said": "af_heart 0.92: The third program is the length, by hand. One list goes in, and one number comes out. Take the arrow that goes three across, and four up."
 },
 "c2": {
  "seconds": 9.844,
  "said": "af_heart 0.92: Three times three is nine. Four times four is sixteen. Together, twenty-five. And five times five is twenty-five, so this arrow is five long."
 },
 "c3": {
  "seconds": 8.734,
  "said": "af_heart 0.92: Three steps again. Square every number. Add the squares up. And take the square root. If you have not written this one yet, stop here, and try it."
 },
 "c4": {
  "seconds": 13.241,
  "said": "af_heart 0.92: In the code, every step has its place. First, a new list, with each number squared. Nine, and sixteen. Then the sum. Twenty-five. And then the square root, which comes from Python's math tools. Five."
 },
 "c5": {
  "seconds": 15.853,
  "said": "af_heart 0.92: There is a second way, and the vector video gave you a hint. The dot product of a list with itself is every number times itself, all added up. Those are the first two steps. So give the list to your first program, twice, and take the root of what comes back."
 },
 "c6": {
  "seconds": 10.328,
  "said": "af_heart 0.92: The usual mistake is to forget the root. Then the answer is twenty-five. But look at the arrow. It goes three across, and four up. It cannot be twenty-five long."
 },
 "c8": {
  "seconds": 8.858,
  "said": "af_heart 0.92: The test tries three and four, and gets five. Three zeros give zero. And four ones make four, and the root of four is two. It passes."
 },
 "d1": {
  "seconds": 14.029,
  "said": "af_heart 0.92: The fourth program is the same length, with Num pie. The steps do not change. Square, add, and take the root. But now each step works on the whole array at once. If you have not written this one yet, stop here, and try it."
 },
 "d2": {
  "seconds": 12.654,
  "said": "af_heart 0.92: This is all of it, on one line. Read it from the inside out. In the middle are the squares. Nine, and sixteen. Around them is the sum. Twenty-five. And around that is the root. Five."
 },
 "d3": {
  "seconds": 14.598,
  "said": "af_heart 0.92: The order matters. Suppose you take the root first, and add afterwards. Then nine goes back to three, and sixteen goes back to four. And three and four make seven. That is the walk along the two sides, and not the length of the arrow."
 },
 "d4": {
  "seconds": 9.902,
  "said": "af_heart 0.92: If one line is hard to read, write three. The work is the same, and you can look at the number after every step. That is also a good way to find a mistake."
 },
 "d5": {
  "seconds": 11.053,
  "said": "af_heart 0.92: Num pie can do all of it in one go, too. That is called norm, which is another word for the length. In your own work, use that one. Here, the point was to see what is inside it."
 },
 "d6": {
  "seconds": 11.687,
  "said": "af_heart 0.92: And here is a test that you can do yourself. Give the same list to number three, and to number four. Your own arrow gives about two point two four, both times. They agree, and it passes."
 },
 "d7": {
  "seconds": 8.876,
  "said": "af_heart 0.92: Now you have two programs for the dot product, and two for the length. The last three programs are built from these. So this is a good place for a break."
 },
 "e1": {
  "seconds": 8.334,
  "said": "af_heart 0.92: The fifth program is normalise. This time, an arrow goes in, and an arrow comes out. It points the same way, and it is one long."
 },
 "e2": {
  "seconds": 7.826,
  "said": "af_heart 0.92: Take three and four. The length is five. Divide both numbers by five, and you get zero point six, and zero point eight."
 },
 "e3": {
  "seconds": 11.676,
  "said": "af_heart 0.92: So there are two steps. Find the length. Then divide by it. And there is one thing to think about, which is an arrow with no length at all. If you have not written this one yet, stop here, and try it."
 },
 "e4": {
  "seconds": 13.841,
  "said": "af_heart 0.92: You have already written step one. The fourth program finds the length, so call it, and keep the answer. Five. You could write the whole sum again here. But then there would be two copies of it, and a mistake would have to be mended twice."
 },
 "e5": {
  "seconds": 9.556,
  "said": "af_heart 0.92: Step two divides the whole array by that length. Three becomes zero point six, and four becomes zero point eight. That new arrow is the answer."
 },
 "e6": {
  "seconds": 8.036,
  "said": "af_heart 0.92: And between the two steps is a question. Is the length zero? Then there is no direction to keep, and the program raises an error."
 },
 "e7": {
  "seconds": 16.441,
  "said": "af_heart 0.92: Num pie will not do that for you. If you divide an arrow of zeros by zero, it prints a warning, and goes on. In every place, you get, not a number. And whatever you work out from that later is spoiled as well. It is better to stop here, where the problem is."
 },
 "e9": {
  "seconds": 12.075,
  "said": "af_heart 0.92: The test checks zero point six, and zero point eight. Then it normalises a longer list, measures it, and gets one. And it hands over three zeros, and waits for an error. It passes."
 },
 "f1": {
  "seconds": 8.236,
  "said": "af_heart 0.92: The sixth program is cosine similarity, the fair score. Two arrows go in, and one number comes out, between minus one and one."
 },
 "f2": {
  "seconds": 13.002,
  "said": "af_heart 0.92: Once more by hand, for you and Maya. The dot product is seven. The two lengths are about two point two four, and three point one six. Seven, divided by both of them, is zero point nine nine."
 },
 "f3": {
  "seconds": 13.905,
  "said": "af_heart 0.92: The steps are these. Find both lengths. Take the dot product. And divide it by the two lengths, multiplied together. You have written a program for each of those parts. If you have not put them together yet, stop here, and try it."
 },
 "f4": {
  "seconds": 4.018,
  "said": "af_heart 0.92: First come the two lengths, from the fourth program. One for each arrow."
 },
 "f5": {
  "seconds": 9.733,
  "said": "af_heart 0.92: And then the formula. Put it beside the code, and you can see that they say the same thing. Above the line is the dot product. Below the line are the two lengths."
 },
 "f6": {
  "seconds": 14.76,
  "said": "af_heart 0.92: For you and Maya, that is seven, divided by about seven point zero seven. Zero point nine nine. For you and Zara, it is nine, divided by about twelve. Zero point seven five. So Maya wins, as before."
 },
 "f6b": {
  "seconds": 10.063,
  "said": "af_heart 0.92: In the vector video, that seven point zero seven was seven point zero eight, because we had rounded the lengths first. The computer rounds nothing until the end."
 },
 "f7": {
  "seconds": 15.738,
  "said": "af_heart 0.92: Look at the brackets around the two lengths. Without them, Python goes from left to right. It divides by your length, and then it multiplies by Maya's. That gives nine point nine. And you can tell that it is wrong, because the fair score is never above one."
 },
 "f8": {
  "seconds": 12.893,
  "said": "af_heart 0.92: In between is the same question as before. An arrow with no length has no direction to compare, so raise an error. The tests do not ask for this one. It is there because a made-up score would be worse."
 },
 "f9": {
  "seconds": 12.082,
  "said": "af_heart 0.92: You also know a second way. Make both arrows one long, and then take the dot product. That is shorter, and normalise already looks out for the zeros. If you wrote it like that, you are right as well."
 },
 "f10": {
  "seconds": 14.977,
  "said": "af_heart 0.92: And one mix-up to look out for. If you call normalise where you meant magnitude, you get an arrow where a number should be. Python then complains that the truth value of an array is ambiguous, because it cannot ask a whole arrow, are you zero?"
 },
 "f11": {
  "seconds": 13.24,
  "said": "af_heart 0.92: The test uses answers that you know. The same direction gives one. A corner gives zero. Opposite arrows give minus one. And halfway to the corner is about zero point seven one. It passes."
 },
 "g1": {
  "seconds": 7.856,
  "said": "af_heart 0.92: And the last one is the search engine. A search goes in, with a dictionary of pages. And the name of the best page comes out."
 },
 "g2": {
  "seconds": 9.121,
  "said": "af_heart 0.92: Here are the search, and the four pages, from the vector video. Fix a flat tyre is four, three, zero. And every page has three numbers of its own."
 },
 "g3": {
  "seconds": 17.027,
  "said": "af_heart 0.92: By hand, you gave every page a fair score. Zero point nine six for repairing punctures. Zero point eight for the history of the bicycle. Zero point three six for the oven. And zero for the bread. Then you found the highest score, and read out the name beside it."
 },
 "g4": {
  "seconds": 8.907,
  "said": "af_heart 0.92: So there are two steps. Score every page. Then give back the name that has the best score. If you have not written this one yet, stop here, and try it."
 },
 "g5": {
  "seconds": 13.745,
  "said": "af_heart 0.92: Step one goes through the pages, and calls the sixth program for each of them. Every score is kept under the name of its page. So now you have a second dictionary, with the same names, and a score in place of each list."
 },
 "g6": {
  "seconds": 12.106,
  "said": "af_heart 0.92: Step two finds the best. And here, look twice. It compares the scores, but what it gives back is a name. That is what the key is for. It says, take the names, and compare them by their scores."
 },
 "g7": {
  "seconds": 5.145,
  "said": "af_heart 0.92: Zero point nine six is the highest. And what comes out is, repairing punctures."
 },
 "g8": {
  "seconds": 13.129,
  "said": "af_heart 0.92: A loop is right as well. Remember the best name so far, and its score. Start with a score that is lower than any real one. Then go through the pages, and whenever one scores higher, remember that one instead."
 },
 "g9": {
  "seconds": 10.221,
  "said": "af_heart 0.92: The usual mistake is to ask only for the biggest score. Then you get zero point nine six, and nobody can say which page it belongs to. The name is gone."
 },
 "g10": {
  "seconds": 19.152,
  "said": "af_heart 0.92: The other one is to use the dot product here, and not the fair score. Be careful, because the tests do not catch this one. But with our pages, the history of the bicycle wins, with forty, because it is long. That is the loudness problem, one last time. And it is the reason that you wrote the sixth program."
 },
 "g11": {
  "seconds": 11.804,
  "said": "af_heart 0.92: The test has four topics. Python, rust, cooking, and baking. One search is close to food, and the other is close to Python, and it finds the right one both times. It passes."
 },
 "z1": {
  "seconds": 14.14,
  "said": "af_heart 0.92: That is all seven. And look at how they fit together. The length is inside normalise. The dot product and the length are inside the fair score. And the fair score is inside the search. Small programs, each doing one thing."
 },
 "z2": {
  "seconds": 12.575,
  "said": "af_heart 0.92: Now put your code beside ours, and find one thing that is different. Then ask yourself why. Ours may be shorter, and yours may be easier to read. What matters is that you can say what every line does."
 },
 "z3": {
  "seconds": 10.552,
  "said": "af_heart 0.92: And try this tomorrow. Open an empty file, and write one of them again, without looking. If it comes, it is yours. If it does not, you know which chapter to come back to."
 },
 "z4": {
  "seconds": 8.721,
  "said": "af_heart 0.92: There is one more problem in the lesson, in a file called stretch. I am not going to explain that one, so that there is something left for you to find out."
 },
 "z5": {
  "seconds": 4.795,
  "said": "af_heart 0.92: In the next video, we will measure how far apart two arrows are. I will see you there."
 }
};
