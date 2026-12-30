/* Written by voice.py: how long each line takes to say. */
var TIMING = {
 "h1": {
  "seconds": 9.041,
  "said": "af_heart 0.92: You search for, fix a flat tyre. And the best answer is a page called, repairing punctures. Look at the words. Not one of them is the same."
 },
 "h2": {
  "seconds": 2.91,
  "said": "af_heart 0.92: So how does a computer know that they mean the same thing?"
 },
 "h3": {
  "seconds": 9.658,
  "said": "af_heart 0.92: It turns each one into a list of numbers. And a list of numbers can be drawn as an arrow. Then it asks one question. Do the arrows point the same way?"
 },
 "h4": {
  "seconds": 14.952,
  "said": "af_heart 0.92: In the last video, a computer found a rule by guessing, and by being a little less wrong each time. But it was given numbers from the start. So how does a sentence, or a person, become numbers in the first place? That is the question for today."
 },
 "h5": {
  "seconds": 16.66,
  "said": "af_heart 0.92: We will begin in plain words, with nothing harder than multiplying and adding. Then we will say the same thing properly, the way it is written in books. We will see what it is used for. We will go back over all of it. And at the end, there are seven small programs for you to write."
 },
 "a1": {
  "seconds": 4.118,
  "said": "af_heart 0.92: Let us start with something smaller than language. Your taste in films."
 },
 "a2": {
  "seconds": 9.373,
  "said": "af_heart 0.92: Give comedies a score. Five means you love them. Zero means you do not mind. And minus five means you cannot stand them. Say you give them two."
 },
 "a3": {
  "seconds": 4.522,
  "said": "af_heart 0.92: Now do the same for horror films. You think they are all right, so you give them one."
 },
 "a4": {
  "seconds": 7.028,
  "said": "af_heart 0.92: Put the two scores together, in a list. Two, and then one. That list is your taste in films, written as numbers."
 },
 "a5": {
  "seconds": 10.352,
  "said": "af_heart 0.92: The order matters. The first place always means comedy, and the second always means horror. If a friend writes theirs the other way round, you cannot compare the two lists."
 },
 "a6": {
  "seconds": 6.442,
  "said": "af_heart 0.92: A list of numbers, where every place has a fixed meaning, is called a vector. The name is harder than the thing."
 },
 "b1": {
  "seconds": 8.466,
  "said": "af_heart 0.92: If you met vectors at school, somebody probably drew you an arrow. It had a length, and a direction. That is the same thing, and here is why."
 },
 "b2": {
  "seconds": 8.394,
  "said": "af_heart 0.92: Let across mean comedy, and let up mean horror. Your list says: go two across, and one up. Draw an arrow to where you end up. That is you."
 },
 "b3": {
  "seconds": 4.978,
  "said": "af_heart 0.92: This is Maya. Three for comedy, one for horror. So, three across, and one up."
 },
 "b4": {
  "seconds": 8.154,
  "said": "af_heart 0.92: Leo does not enjoy comedies, but likes to be scared. Minus means go the other way. So Leo is one to the left, and two up."
 },
 "b5": {
  "seconds": 3.41,
  "said": "af_heart 0.92: And Sam dislikes them both. Two to the left, and one down."
 },
 "b6": {
  "seconds": 5.044,
  "said": "af_heart 0.92: Now look at the picture. If you wanted a film to watch tonight, which of them would you ask?"
 },
 "b7": {
  "seconds": 8.164,
  "said": "af_heart 0.92: Maya. Your two arrows nearly lie on top of each other. You can see that. But a computer cannot look at a picture. It needs a sum."
 },
 "c1": {
  "seconds": 10.044,
  "said": "af_heart 0.92: So take the two lists, and compare them one place at a time. Comedy first. You said two, and Maya said three. Multiply them. Two times three is six."
 },
 "c2": {
  "seconds": 4.617,
  "said": "af_heart 0.92: Then horror. One times one is one. Now add. Six and one make seven."
 },
 "c3": {
  "seconds": 6.193,
  "said": "af_heart 0.92: Seven is how much the two of you agree. The more strongly you both like the same things, the bigger it gets."
 },
 "c4": {
  "seconds": 11.21,
  "said": "af_heart 0.92: Now try Sam. Two times minus two is minus four. One times minus one is minus one. Together, that is minus five. Below zero means that you disagree."
 },
 "c5": {
  "seconds": 6.707,
  "said": "af_heart 0.92: And Leo. Two times minus one is minus two. One times two is two. They cancel out, and leave zero."
 },
 "c6": {
  "seconds": 8.182,
  "said": "af_heart 0.92: Look at those two arrows. They make a perfect corner. Leo is not your opposite. Leo's taste says nothing about yours, for or against."
 },
 "c7": {
  "seconds": 8.302,
  "said": "af_heart 0.92: What if two people both dislike something? That is a kind of agreement too. And the sum knows it, because minus times minus makes plus."
 },
 "c8": {
  "seconds": 7.375,
  "said": "af_heart 0.92: Multiply place by place, then add it all up. This sum is called the dot product, and machine learning is built on it."
 },
 "d1": {
  "seconds": 6.51,
  "said": "af_heart 0.92: Try one yourself. Omar gives comedy three, and horror minus two. How much does Omar agree with you?"
 },
 "d2": {
  "seconds": 10.086,
  "said": "af_heart 0.92: Two times three is six. One times minus two is minus two. Six, take away two, is four. That is above zero, so you agree more than you disagree."
 },
 "e1": {
  "seconds": 6.938,
  "said": "af_heart 0.92: But this sum has a weakness, and it catches people out. Meet Zara. Zara gives comedy two, and horror five."
 },
 "e2": {
  "seconds": 8.57,
  "said": "af_heart 0.92: Two times two is four. One times five is five. That makes nine. And Maya only got seven. So the sum says: ask Zara."
 },
 "e3": {
  "seconds": 6.985,
  "said": "af_heart 0.92: Now look at the arrows. Zara is mostly there for the horror, and you prefer comedy. It is Maya who points your way."
 },
 "e4": {
  "seconds": 8.168,
  "said": "af_heart 0.92: Zara won by being loud. Big scores make a long arrow, and a long arrow can win the sum, even when it does not point your way."
 },
 "f1": {
  "seconds": 5.748,
  "said": "af_heart 0.92: So take the loudness out. Keep the direction of every arrow, but make them all the same length."
 },
 "f2": {
  "seconds": 14.364,
  "said": "af_heart 0.92: First, how long is an arrow? Take one that goes four across, and three up. Four times four is sixteen. Three times three is nine. Together, twenty-five. And that is five times five. So this arrow is five long."
 },
 "f2b": {
  "seconds": 11.438,
  "said": "af_heart 0.92: That is the length of a vector. Multiply each number by itself, add them up, and then look for the number which, times itself, gives you that. In the next part, you will see why it works."
 },
 "f3": {
  "seconds": 9.71,
  "said": "af_heart 0.92: Now divide both of its numbers by five. Zero point eight, and zero point six. It still points the same way, but now it is exactly one long."
 },
 "f3b": {
  "seconds": 6.795,
  "said": "af_heart 0.92: This has a name. It is called normalising. To normalise an arrow, divide every number in it by its length."
 },
 "f4a": {
  "seconds": 12.351,
  "said": "af_heart 0.92: Now you, Maya, and Zara. First, the lengths. You are two and one. Two times two is four, and one times one is one. That makes five. So we need the number which, times itself, makes five."
 },
 "f4r": {
  "seconds": 15.196,
  "said": "af_heart 0.92: It is called the square root of five, and this is the sign for it. Two is too small, because two times two is only four. Three is too big, because that makes nine. So it is somewhere in between, and a calculator says, about two point two four."
 },
 "f4s": {
  "seconds": 13.208,
  "said": "af_heart 0.92: You can check that. Two point two four, times itself, is very nearly five. In the next part, there is a picture that shows what a square root is, and why it gives you the length. For now, a calculator is enough."
 },
 "f4t": {
  "seconds": 12.897,
  "said": "af_heart 0.92: Now Maya. Nine and one make ten, and the square root of ten is about three point one six. And Zara. Four and twenty-five make twenty-nine, and the square root of that is about five point three nine."
 },
 "f4": {
  "seconds": 6.809,
  "said": "af_heart 0.92: Do that to you, to Maya, and to Zara. Every arrow now ends on the same circle, so nobody can shout."
 },
 "f4b": {
  "seconds": 17.487,
  "said": "af_heart 0.92: These are the new numbers. Two and one, divided by two point two four, become zero point eight nine, and zero point four five. Maya becomes zero point nine five, and zero point three two. And Zara, zero point three seven, and zero point nine three."
 },
 "f5a": {
  "seconds": 14.463,
  "said": "af_heart 0.92: Now do the sum again, with the new numbers. You and Maya. Zero point eight nine, times zero point nine five. Plus, zero point four five, times zero point three two. That comes to zero point nine nine."
 },
 "f5": {
  "seconds": 8.004,
  "said": "af_heart 0.92: Now do the same with Zara. This time, it comes to zero point seven five. So Maya wins, which is what your eyes told you."
 },
 "f6": {
  "seconds": 10.722,
  "said": "af_heart 0.92: And the answer is easier to read. One means the same direction. Zero means a corner. Minus one means exactly opposite. This is called cosine similarity."
 },
 "g1": {
  "seconds": 8.863,
  "said": "af_heart 0.92: Two scores do not say much about a person. So add a third one, for romance. Now the arrows point out into a room, and not along a page."
 },
 "g2": {
  "seconds": 5.6,
  "said": "af_heart 0.92: The sum has one more part, and nothing else changes. Six, and one, and eight. Fifteen."
 },
 "g3": {
  "seconds": 7.978,
  "said": "af_heart 0.92: With a fourth number, nobody can draw the picture any more. But the sum does not need a picture. Multiply place by place, and add."
 },
 "g4": {
  "seconds": 10.58,
  "said": "af_heart 0.92: And that is what happened to your search. Your words became a list of hundreds of numbers. Nobody chose them by hand. A computer learned them, from a huge amount of writing."
 },
 "g5": {
  "seconds": 14.769,
  "said": "af_heart 0.92: It learned to give words with similar meanings similar directions. So it compares your arrow with the arrow of every page, and finds the ones that point your way. Search engines look at other things too, but this is how they see past the words."
 },
 "k1": {
  "seconds": 5.546,
  "said": "af_heart 0.92: Four things to remember. A vector is a list of numbers, where every place has a fixed meaning."
 },
 "k2": {
  "seconds": 5.817,
  "said": "af_heart 0.92: The dot product. Multiply place by place, and add, and you find out how much two lists agree."
 },
 "k2b": {
  "seconds": 4.711,
  "said": "af_heart 0.92: Normalise. Divide an arrow by its length, and only its direction is left."
 },
 "k3": {
  "seconds": 6.621,
  "said": "af_heart 0.92: And cosine similarity. Do that to both arrows before you take the dot product, and you compare them fairly."
 },
 "m1": {
  "seconds": 11.709,
  "said": "af_heart 0.92: If you only wanted the idea, you have it now, and this is a good place for a break. The rest of the video goes deeper. Nothing you have seen will change. We are only going to look at it more closely."
 },
 "s1": {
  "seconds": 13.605,
  "said": "af_heart 0.92: Open a book about this, or look at somebody else's code, and you will not find Maya in it. You will find letters and signs. It can look like another language. But every sign in it stands for something that you have already done."
 },
 "s2": {
  "seconds": 8.936,
  "said": "af_heart 0.92: Start with one letter for a whole list. Call your list eigh, and call Maya's list bee. So eigh is not one number. It is all of your numbers, in order."
 },
 "s3": {
  "seconds": 13.043,
  "said": "af_heart 0.92: To point at one place, write a small number beside the letter. Eigh one is the first number in your list. Two. Eigh two is the second. One. The small number is not part of any sum. It is only an address."
 },
 "s4": {
  "seconds": 14.584,
  "said": "af_heart 0.92: How many places are there? That is called the dimension. Your list has two places, so it has two dimensions. A list of seven hundred numbers has seven hundred dimensions. It sounds like science fiction. It only means a longer list."
 },
 "s5": {
  "seconds": 11.976,
  "said": "af_heart 0.92: Now write down what you did with Maya. Eigh one times bee one, plus, eigh two times bee two. Put the numbers in. Two times three, plus, one times one. Seven, the same as before."
 },
 "s6": {
  "seconds": 16.461,
  "said": "af_heart 0.92: With seven hundred places, nobody wants to write all of that. So there is a short way. This sign is a Greek letter S, called sigma, and it stands for sum. Below it, you see where to start. Above it, where to stop. And beside it is the thing to add each time."
 },
 "s7": {
  "seconds": 13.529,
  "said": "af_heart 0.92: So you read it like this. Let i be one, then two, and go on to the last place. Each time, multiply eigh i by bee i. And add everything up. If you have written code before, that may remind you of something."
 },
 "s8": {
  "seconds": 7.726,
  "said": "af_heart 0.92: And the shortest way of all is, eigh dot bee. That dot is where the name comes from. These are three ways of writing the same sum."
 },
 "s8b": {
  "seconds": 15.556,
  "said": "af_heart 0.92: Put them together, and you have what a book would give you. Eigh dot bee is the sum, from i equals one, up to n, of eigh i times bee i. The n only means, however many places there are. So this one line works for two numbers, and for seven hundred."
 },
 "s9": {
  "seconds": 6.466,
  "said": "af_heart 0.92: Try one with three places. Eigh is one, zero, four. Bee is three, five, two. What is eigh dot bee?"
 },
 "s10": {
  "seconds": 13.175,
  "said": "af_heart 0.92: One times three is three. Zero times five is zero. Four times two is eight. That makes eleven. And look at the middle. There was a five there, but the other list had a zero. So that place added nothing."
 },
 "s11": {
  "seconds": 13.362,
  "said": "af_heart 0.92: One warning. What if one list has three places, and the other has only two? Then the last number has no partner. There is no answer, not even a bad one. So a good program stops, and says so, and does not guess."
 },
 "l1": {
  "seconds": 9.314,
  "said": "af_heart 0.92: Now the length. Earlier, an arrow went four across and three up, and we said that it was five long. You had to take my word for it. Here is why it is true."
 },
 "l2": {
  "seconds": 15.925,
  "said": "af_heart 0.92: Build a square on each side. The side of three makes a square of nine tiles. The side of four makes a square of sixteen. Now pick up every one of those tiles, and lay them along the arrow. They fill one square exactly. And it is five tiles wide."
 },
 "l3": {
  "seconds": 13.575,
  "said": "af_heart 0.92: That works for every corner like this one. People have known it for more than two thousand years, and it is named after Pythagoras. And every arrow makes a corner like this, because it goes some way across, and some way up."
 },
 "l4": {
  "seconds": 12.356,
  "said": "af_heart 0.92: So here is the rule. Multiply each number by itself, and add those up. Then ask, which number, times itself, gives me that? That last step is the square root, and you have already met its sign."
 },
 "l5": {
  "seconds": 9.159,
  "said": "af_heart 0.92: The length has a sign of its own. Two upright lines around the letter. Some people call it the magnitude, and some call it the norm. They mean the same thing."
 },
 "l5b": {
  "seconds": 20.75,
  "said": "af_heart 0.92: Now the whole rule, in signs. The length of eigh is the square root of eigh one squared, plus eigh two squared. Squared only means, times itself, and it is written as a small two, up high. For four and three, that is sixteen, plus nine. Twenty-five. And the root of that is five. And for a list of any length, sigma does the adding."
 },
 "l6": {
  "seconds": 15.772,
  "said": "af_heart 0.92: Take your own arrow. Two, and one. Two times two is four. One times one is one. That makes five. And no whole number, times itself, makes five. It is about two point two four. Most lengths are untidy like that, and it does no harm."
 },
 "l6b": {
  "seconds": 17.202,
  "said": "af_heart 0.92: We will need two more, so let us do them now. Maya is three and one. Nine, and one, make ten. The square root of ten is about three point one six. Zara is two and five. Four, and twenty-five, make twenty-nine. And the square root of that is about five point three nine."
 },
 "l7": {
  "seconds": 14.133,
  "said": "af_heart 0.92: And with three places? One, two, two. One, and four, and four, make nine. So the length is three. The arrow is out in the room now, but the rule has not changed. It does not change for seven hundred places either."
 },
 "l8": {
  "seconds": 7.275,
  "said": "af_heart 0.92: Here is one to try. What do you get when you take the dot product of a list with itself? Use your own list. Two, and one."
 },
 "l9": {
  "seconds": 13.444,
  "said": "af_heart 0.92: Two times two is four, one times one is one, and together that is five. Now look back at how you worked out your own length, a moment ago. You will find that same five. Remember it. It will save you some work later."
 },
 "u1": {
  "seconds": 14.108,
  "said": "af_heart 0.92: The next idea is normalising, and you have done that too. Take the arrow, and divide it by its own length. In signs, it is this short. The answer is often written with a small hat, which means, this one is one long."
 },
 "u2": {
  "seconds": 13.621,
  "said": "af_heart 0.92: To divide a list by a number, divide every place in it. Take four and three again. The length is five. Four, divided by five, is zero point eight. Three, divided by five, is zero point six."
 },
 "u3": {
  "seconds": 18.246,
  "said": "af_heart 0.92: And you can check it. Zero point eight, times itself, is zero point six four. Zero point six, times itself, is zero point three six. Together, that is exactly one, and the square root of one is one. So it really is one long. An arrow like that is called a unit vector."
 },
 "u4": {
  "seconds": 13.493,
  "said": "af_heart 0.92: One arrow cannot be normalised. Think of somebody who gives everything a zero. Their arrow has no length, so it has no direction either. And you would have to divide by zero. So a good program stops, and says so."
 },
 "o1": {
  "seconds": 15.606,
  "said": "af_heart 0.92: Now all of it together, in the fair score. Before, we shrank both arrows until they were one long, and then we did the sum. There is a second way, and it gives the same answer. Do the sum first, with the arrows as they are. Then divide by both lengths."
 },
 "o2": {
  "seconds": 23.08,
  "said": "af_heart 0.92: For you and Maya, start with the sum. Two times three, plus one times one. Seven. Now the two lengths that we worked out. Yours is the square root of five, about two point two four. Maya's is the square root of ten, about three point one six. Multiply those two, and you get about seven point zero eight. And seven, divided by that, is zero point nine nine."
 },
 "o3": {
  "seconds": 20.917,
  "said": "af_heart 0.92: Now Zara. Two times two, plus one times five. The sum is nine, and that looked better. But Zara's length is the square root of twenty-nine, about five point three nine. Multiply it by yours, and you get about twelve. And nine, divided by twelve, is zero point seven five. A long arrow has to pay for its length."
 },
 "o3b": {
  "seconds": 4.742,
  "said": "af_heart 0.92: So now you have seen both ways. Let us put them side by side, for you and Maya."
 },
 "o3c": {
  "seconds": 19.039,
  "said": "af_heart 0.92: On the left is the first way. Make both arrows one long. You become zero point eight nine, and zero point four five. Maya becomes zero point nine five, and zero point three two. Then do the sum. Zero point eight five, plus zero point one four, is zero point nine nine."
 },
 "o3d": {
  "seconds": 12.032,
  "said": "af_heart 0.92: On the right is the second way. Do the sum first, and you get seven. Multiply the two lengths, and you get about seven point zero eight. Then divide, and it is zero point nine nine again."
 },
 "o3e": {
  "seconds": 16.686,
  "said": "af_heart 0.92: Why do they agree? Both ways divide by the same two lengths. One does it at the start, and the other does it at the end. And that makes no difference. Take six and four, and halve them. Three, and two, make five. Or add them first. That is ten, and half of ten is five."
 },
 "o3f": {
  "seconds": 15.464,
  "said": "af_heart 0.92: So which one should you use? For two lists, the second way is less work, because you divide only once. But when you compare one list with thousands of others, you can make each of them one long, once, and keep it. After that, every score is only the sum."
 },
 "o4": {
  "seconds": 13.058,
  "said": "af_heart 0.92: In signs, the second way looks like this. On top is eigh dot bee, which says how much they agree. Below are the two lengths, which take the loudness out. If you meet this in a book, you can now read every part of it."
 },
 "o4b": {
  "seconds": 12.985,
  "said": "af_heart 0.92: And the first way is even shorter. Eigh hat, dot, bee hat. The hats say that both arrows are already one long, so there is nothing left to divide by. The two sides are equal, and you may use either one."
 },
 "o5": {
  "seconds": 13.197,
  "said": "af_heart 0.92: But why does the answer never go above one? To see that, make both arrows one long. Lay one of them flat, and shine a light straight down on the other. It throws a shadow. And the length of that shadow is the dot product."
 },
 "o6": {
  "seconds": 17.941,
  "said": "af_heart 0.92: When they point the same way, the shadow is as long as the arrow. One. Turn the arrow away, and the shadow gets shorter. At a corner, there is no shadow left. Zero. Go further, and the shadow falls on the other side. That is what below zero looks like. And when they are opposite, minus one."
 },
 "o7": {
  "seconds": 13.517,
  "said": "af_heart 0.92: A shadow like this cannot be longer than the arrow that makes it. So the score always stays between minus one and one. In school, the length of that shadow is called the cosine of the angle. That is all the name means."
 },
 "o7b": {
  "seconds": 21.522,
  "said": "af_heart 0.92: The angle has a sign of its own, the Greek letter theta. So the whole line says, the cosine of theta is eigh dot bee, divided by both lengths. You and Maya are about eight degrees apart, and that gives zero point nine nine. You and Zara are about forty-two degrees apart. Zero point seven five. And at ninety degrees, you get zero."
 },
 "o7c": {
  "seconds": 15.135,
  "said": "af_heart 0.92: Now move the two lengths to the other side, and you can see what the dot product was made of all along. One length, times the other length, times how well they line up. That is why Zara could win. The direction was worse, but the length made up for it."
 },
 "o9": {
  "seconds": 4.189,
  "said": "af_heart 0.92: Your turn. Eigh is three, four. Bee is four, three. What is the fair score?"
 },
 "o10": {
  "seconds": 20.497,
  "said": "af_heart 0.92: Three times four is twelve. Four times three is twelve. So the sum is twenty-four. For the lengths, nine and sixteen make twenty-five, so both arrows are five long. And five times five is twenty-five. Twenty-four, divided by twenty-five, is zero point nine six. They point in nearly the same direction."
 },
 "n1": {
  "seconds": 6.881,
  "said": "af_heart 0.92: So far, every list has been about films. But nothing in the sum knows what a film is. So what else can be a list?"
 },
 "n2": {
  "seconds": 13.126,
  "said": "af_heart 0.92: A house can. Its size in square feet. The number of bedrooms. Its age in years. Fifteen hundred, three, twelve. As long as every house uses the same places, in the same order, you can compare them."
 },
 "n3": {
  "seconds": 10.616,
  "said": "af_heart 0.92: A picture can. Look closely, and it is a grid of tiny squares, and each one has a brightness. Read them off, row by row, and the picture is a long list of numbers."
 },
 "n4": {
  "seconds": 15.122,
  "said": "af_heart 0.92: And words can, which is where we started. The places in that list have no names. A computer worked them out by itself, so that words which are used in the same way end up pointing the same way. A learned list like that is called an embedding."
 },
 "n5": {
  "seconds": 14.517,
  "said": "af_heart 0.92: But be careful what you put in a list. Here are two houses. One has three bedrooms, and is twelve years old. The other has one bedroom, and is sixty years old. They are very different homes. And the fair score says zero point nine nine nine."
 },
 "n6": {
  "seconds": 20.934,
  "said": "af_heart 0.92: Why? Because size is counted in hundreds, and bedrooms are counted in ones. So the size does all the talking. It is the loudness problem again, but this time inside one list. The cure is to put every place on the same scale first, and there is a lesson for that later on. For now, remember that the sum believes whatever you give it."
 },
 "r1": {
  "seconds": 7.862,
  "said": "af_heart 0.92: You may have heard that artificial intelligence is made of neurons. Here is what one of them does. It is less mysterious than the name."
 },
 "r2": {
  "seconds": 12.413,
  "said": "af_heart 0.92: Say you want a small machine that tells you whether to go and see a film tonight. What goes in is a list about the film. How funny is it, and how scary? This one gets three for funny, and one for scary."
 },
 "r3": {
  "seconds": 13.622,
  "said": "af_heart 0.92: The machine keeps a list of its own, which says how much each of those things matters. Two for funny, and one for scary. These are called the weights. And you know what comes next. Multiply place by place, and add. Seven."
 },
 "r4": {
  "seconds": 9.998,
  "said": "af_heart 0.92: Then it adds one more number, called the bias. Think of it as how hard it is to get you off the sofa. Say, minus five. Seven, take away five, is two."
 },
 "r5": {
  "seconds": 9.535,
  "said": "af_heart 0.92: And last, one simple rule. If the answer is below zero, say zero. If it is not, leave it alone. So this film gets a two. Go and see it."
 },
 "r6": {
  "seconds": 14.13,
  "said": "af_heart 0.92: Here is another film. Nothing funny, and three for scary. Two times zero is zero. One times three is three. Take away five, and that is minus two. It is below zero, so the machine says zero. Stay at home."
 },
 "r7": {
  "seconds": 9.554,
  "said": "af_heart 0.92: That is a neuron. A dot product, one number added, and one simple rule. It asks, how much does this list agree with the one that I am looking for?"
 },
 "r8": {
  "seconds": 13.857,
  "said": "af_heart 0.92: In the last video, the computer turned a number up and down until its mistakes were small. The weights are those numbers. Learning means turning the weights. And a network is many neurons, each of them looking for something different."
 },
 "r9": {
  "seconds": 7.171,
  "said": "af_heart 0.92: The models that write text have billions of weights. And most of the work they do is this same sum, over and over again."
 },
 "r10": {
  "seconds": 15.684,
  "said": "af_heart 0.92: If that went by quickly, do not worry. You do not need any of it for today. Later in this course, we build a neuron, and then a whole network, from nothing, one small step at a time. For now, keep one thing. In the middle of it all is a sum that you already know."
 },
 "q1": {
  "seconds": 5.784,
  "said": "af_heart 0.92: Now let us build the thing that we started with. A search engine, small enough to work out by hand."
 },
 "q2": {
  "seconds": 8.29,
  "said": "af_heart 0.92: Give every page three numbers. How much is it about bicycles? How much is it about repairing things? And how much is it about baking?"
 },
 "q3": {
  "seconds": 7.083,
  "said": "af_heart 0.92: The search is, fix a flat tyre. That is a lot about bicycles, and a lot about repairing. Four, three, zero."
 },
 "q4": {
  "seconds": 16.786,
  "said": "af_heart 0.92: And here are four pages. Repairing punctures. Three, four, zero. A history of the bicycle. That is a long page, and all of it is about bicycles. Ten, zero, zero. Mend your oven. Zero, three, four. And, easy bread. Zero, zero, five."
 },
 "q5": {
  "seconds": 12.989,
  "said": "af_heart 0.92: First, try only the dot product, one page at a time. Repairing punctures. Four times three is twelve. Three times four is twelve. Zero times zero is zero. Together, twenty-four."
 },
 "q5b": {
  "seconds": 13.709,
  "said": "af_heart 0.92: The history of the bicycle. Four times ten is forty, and the other two places are zero. So, forty. Mend your oven. Only the middle place counts, and three times three is nine. And easy bread gets zero."
 },
 "q5c": {
  "seconds": 6.305,
  "said": "af_heart 0.92: So the winner is the history of the bicycle. That page will not mend your tyre. It won because it is long."
 },
 "q6": {
  "seconds": 19.122,
  "said": "af_heart 0.92: Now the fair score, and for that we need the lengths. The search is four, three, zero. Sixteen and nine make twenty-five, so the search is five long. The history is ten, zero, zero. Ten times ten is a hundred, so that page is ten long. Work out the other three, and each of them is five long."
 },
 "q6b": {
  "seconds": 17.658,
  "said": "af_heart 0.92: The fair score is the sum, divided by both lengths. The length of the search, and the length of the page. For repairing punctures, the sum was twenty-four. The lengths are five and five, which make twenty-five. Twenty-four, divided by twenty-five, is zero point nine six."
 },
 "q6c": {
  "seconds": 15.928,
  "said": "af_heart 0.92: For the history, the sum was forty. The search is five long, and the page is ten long. Five times ten is fifty. So it is forty, divided by fifty. Zero point eight. Then the oven gets zero point three six, and the bread gets zero."
 },
 "q7": {
  "seconds": 4.018,
  "said": "af_heart 0.92: Repairing punctures wins. And not one of its words was in the search."
 },
 "q8": {
  "seconds": 17.277,
  "said": "af_heart 0.92: That is a search engine. Turn everything into lists. Score each one against the search. Keep the best. A real one has hundreds of numbers for each page, and millions of pages, and its numbers are learned, where I made mine up. But the sum is the one you have just seen."
 },
 "q9": {
  "seconds": 10.395,
  "said": "af_heart 0.92: When a shop says, people who liked this also liked that. Or when a chatbot looks something up in your documents before it answers. Very often, this is the sum underneath."
 },
 "z0": {
  "seconds": 6.921,
  "said": "af_heart 0.92: Before the exercises, let us go back over all of it. There are four ideas, and each one uses the ones before."
 },
 "z1": {
  "seconds": 8.351,
  "said": "af_heart 0.92: One. The dot product. It tells you how much two lists agree. Multiply place by place, and add. For you and Maya, that is seven."
 },
 "z2": {
  "seconds": 9.3,
  "said": "af_heart 0.92: Two. The length. It tells you how long an arrow is. Square each number, add them up, and take the square root. For you, that is about two point two four."
 },
 "z3": {
  "seconds": 11.02,
  "said": "af_heart 0.92: Three. Normalise. It keeps the direction, and makes the arrow one long. Divide every number by the length. You become zero point eight nine, and zero point four five."
 },
 "z4": {
  "seconds": 10.961,
  "said": "af_heart 0.92: And four. Cosine similarity. It tells you whether two arrows point the same way. The dot product, divided by both lengths. For you and Maya, zero point nine nine."
 },
 "z5": {
  "seconds": 10.727,
  "said": "af_heart 0.92: If one of these still feels shaky, this is a good moment to go back to it. Every chapter of this video has a name, so you can jump straight there. What comes next uses all four."
 },
 "y1": {
  "seconds": 11.573,
  "said": "af_heart 0.92: To write the programs, you need a little Python. I am not going to teach it here, because other people already do that very well, and you may know most of it. But here is the list, so that you can check."
 },
 "y2": {
  "seconds": 12.332,
  "said": "af_heart 0.92: Lists, and how to reach one place in them. Loops. Functions, which take something in, and give something back. Raising an error, for when there is no answer. And dictionaries, which keep things by name."
 },
 "y3": {
  "seconds": 9.678,
  "said": "af_heart 0.92: Then, from a library called Num pie, three things. How to make an array. How to do sums with a whole array at once. And how to ask an array for its shape."
 },
 "y4": {
  "seconds": 11.074,
  "said": "af_heart 0.92: There is a link for each of these below the video, and the lesson page goes through them with small examples. If something on this list is new to you, learn that first, and then come back."
 },
 "w1": {
  "seconds": 14.318,
  "said": "af_heart 0.92: And now it is your turn. There are seven small programs to write. For each one, I will tell you what goes in, what has to come out, and what to look out for. How to get from one to the other is your part, and that is the part that makes it stay."
 },
 "w2": {
  "seconds": 19.006,
  "said": "af_heart 0.92: One. The dot product, by hand. Two lists go in, and one number comes out. One, two, three, with four, five, six, should give you thirty-two. Write it in plain Python, with a loop, because here you are building the machine yourself. And if the two lists are not the same length, there is no answer. Raise an error."
 },
 "w3": {
  "seconds": 20.92,
  "said": "af_heart 0.92: Two. The dot product again, this time with Num pie, and without a loop. Two arrays go in, and the same number comes out. There is more than one way to do it, and finding one is the exercise. Then race the two of them. With two million numbers, Num pie is usually more than a hundred times faster, and that is why everybody uses it."
 },
 "w4": {
  "seconds": 12.851,
  "said": "af_heart 0.92: Three. The length, by hand. One list goes in, and its length comes out. Three and four should give you five. It has to work for a list of any size, and not only for two numbers. You have already written most of it."
 },
 "w5": {
  "seconds": 10.651,
  "said": "af_heart 0.92: Four. The length, with Num pie, and without a loop. It should always agree with number three. If the two ever disagree, one of them is wrong, and that is a very useful thing to know."
 },
 "w6": {
  "seconds": 17.434,
  "said": "af_heart 0.92: Five. Normalise. This time an arrow goes in, and an arrow comes out. It points the same way, and it is one long. Three and four should become zero point six, and zero point eight. And look out for the arrow that is all zeros. It has no direction, so raise an error."
 },
 "w7": {
  "seconds": 14.997,
  "said": "af_heart 0.92: Six. Cosine similarity. Two arrays go in, and one number comes out, between minus one and one. You already know some answers to test it with. The same direction gives one. A corner gives zero. And opposite arrows give minus one."
 },
 "w8": {
  "seconds": 16.828,
  "said": "af_heart 0.92: And seven. The search engine. What goes in is a search, and a dictionary of pages, where each name has its list. What comes out is one name. The page that points most nearly the same way as the search. So look for the best fair score, and not for the biggest sum."
 },
 "w9": {
  "seconds": 15.202,
  "said": "af_heart 0.92: If you get stuck, make it smaller. Take two numbers, and a piece of paper. Work out by hand what the answer should be. Then find the place where your program says something else. Being stuck does not mean that you cannot do it. It is the part where you are learning."
 },
 "w10": {
  "seconds": 12.964,
  "said": "af_heart 0.92: Every program comes with tests, so you will know when it is right. You will find them all in the lesson, and the link is below this video. When all seven pass, open the walkthrough, and compare your way with another one."
 },
 "k4": {
  "seconds": 10.432,
  "said": "af_heart 0.92: Here is a question to leave with. This person points exactly your way, but is further from you. And this one is nearer, but points somewhere else. Which of them is more like you?"
 },
 "k5": {
  "seconds": 13.37,
  "said": "af_heart 0.92: Think about it, because the next video starts there. We will measure how far apart two arrows are, and find out when that is the better question. But first, go and write your seven programs. I will see you in the next one."
 }
};
