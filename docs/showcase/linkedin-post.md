I've rebuilt a personal project, a cyber security training simulator, and it's now on GitHub.

The first version was a Python desktop quiz with a countdown, points and badges. Going back to it, I found that the right answer was option one in every single question. It was also always the longest. You could get full marks without reading anything.

So I started again with a different question: would you have noticed?

In Second Look you get the actual screen. An email about your payslip, a call from "IT", a man with a toolbox at the staff door. You can look behind the sender's name, highlight whatever bothers you and check it another way. Then you decide, and say how sure you are.

Afterwards the same screen comes back with notes on what you noticed and what you missed. Some of the situations are completely genuine, because reporting everything has a cost as well.

A few decisions I'm pleased with:

- There's no timer. Time pressure is the attacker's tool, so it seemed odd to use it for teaching.
- Exercises are typed data, so a new one needs no interface code. Tests check that no story has a dead end and that the length of an option doesn't give away the answer.
- Only what you did is saved. Results are worked out from the content each time, so fixing a piece of feedback fixes it everywhere.
- It runs entirely in the browser. No accounts, no tracking, nothing sent anywhere.

It's built with React and TypeScript, and tested in a real browser, including with only a keyboard. It hasn't been tried with real learners yet, so if you run awareness training I'd be glad to hear what you'd change.

Try it in your browser: https://alfiehealy.github.io/cyber-training-simulator/

The code: https://github.com/alfiehealy/cyber-training-simulator

#CyberSecurity #TypeScript
