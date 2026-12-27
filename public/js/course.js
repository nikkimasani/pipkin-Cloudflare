/* Pipkin course content. Task kinds:
   read  - a short explanation with an example you can run
   pick  - multiple choice          out   - predict what prints
   fill  - fill the blank           order - put the lines in order
   write - write or fix real code; graded by running it beside the model answer
   Inline `code` in text is shown in the code font. */
const T = String.raw;
const read = (title, text, code) => ({ k: 'read', title, text, code });
const pick = (q, code, opts, a, why) => ({ k: 'pick', q, code, opts, a, why });
const out = (q, code, a, why) => ({ k: 'out', q, code, a, why });
const fill = (q, code, opts, a, why) => ({ k: 'fill', q, code, opts, a, why });
const order = (q, code, why) => ({ k: 'order', q, lines: code.split('\n'), why });
const write = (q, start, sol, hint, test, need) => ({ k: 'write', q, start, sol, hint, test, need });

const WEEKS = [
{ name: 'First steps', goal: 'Print, store, calculate and decide', lessons: [
 { id: 'print', name: 'Say something', about: 'print() and text', tasks: [
  read('Python does what you type, top to bottom', 'A program is a list of instructions. `print()` is the instruction that shows something on screen. Text goes inside quotes so Python knows it is text and not a command.', T`print("Hello, Houston")
print("This line runs second")`),
  pick('Which line will show the word Ready?', '', ['print(Ready)', 'print("Ready")', 'show "Ready"', '"Ready".print'], 1, 'Text needs quotes. Without them Python looks for something named Ready and stops with a NameError.'),
  out('What does this print?', T`print("2 + 2")`, '2 + 2', 'The quotes make it text, so Python shows it exactly and does no math.'),
  fill('Finish the line so it prints Hi.', T`print(___)`, ['Hi', '"Hi"', '(Hi)'], '"Hi"', 'Quotes on both sides turn Hi into text.'),
  write('Print two lines: `Good morning` and then `Time to code`.', T`# write your two print lines below
`, T`print("Good morning")
print("Time to code")`, 'Use print() twice, once per line. Each piece of text needs its own quotes.'),
  write('This program is broken. Fix it so it prints `Backup finished`.', T`print("Backup finished)`, T`print("Backup finished")`, 'Count the quote marks. Text needs one at each end.'),
 ]},
 { id: 'vars', name: 'Name your data', about: 'Variables', tasks: [
  read('A variable is a name for a value', 'Use `=` to give a value a name. After that, use the name and Python swaps in the value. Names use letters, numbers and underscores, and cannot start with a number.', T`city = "Houston"
apps = 12
print(city)
print(apps)`),
  out('What does this print?', T`score = 5
score = 9
print(score)`, '9', 'The second line replaces the first value. A name holds one value at a time.'),
  pick('Which name is allowed?', '', ['2nd_place', 'total-cost', 'total_cost', 'total cost'], 2, 'Underscores are fine. Dashes read as minus, spaces split the name, and a name cannot start with a digit.'),
  order('Put the lines in order so it prints 30.', T`price = 10
total = price * 3
print(total)`, 'A name has to exist before a later line can use it.'),
  write('Make a variable called `coffee` that holds `4`, then print it.', '', T`coffee = 4
print(coffee)`, 'Two lines: name = value, then print(name). No quotes around the name when you print it.', '', [[/coffee\s*=/, 'Create a variable called coffee.'], [/print\s*\(\s*coffee\s*\)/, 'Print the variable by its name.']]),
  write('Swap the values so `a` holds `"tea"` and `b` holds `"milk"`. Do it without retyping the words.', T`a = "milk"
b = "tea"
# swap them here

print(a, b)`, T`a = "milk"
b = "tea"
a, b = b, a
print(a, b)`, 'Python can assign two names at once: a, b = b, a'),
 ]},
 { id: 'nums', name: 'Do the math', about: 'Numbers and operators', tasks: [
  read('Python is a good calculator', 'Use `+ - * /` as you expect. Three more are worth knowing: `**` is power, `//` divides and drops the remainder, and `%` gives you only the remainder.', T`print(7 / 2)
print(7 // 2)
print(7 % 2)
print(2 ** 5)`),
  out('What does this print?', T`print(17 % 5)`, '2', '5 goes into 17 three times, which is 15, and 2 is left over.'),
  out('What does this print?', T`print(2 + 3 * 4)`, '14', 'Multiplication happens before addition. Use brackets if you want the 2 + 3 first.'),
  fill('Turn 200 minutes into whole hours.', T`hours = 200 ___ 60
print(hours)`, ['/', '//', '%'], '//', '// keeps only the whole hours: 3. A single / would give 3.33 and a tail of digits.'),
  write('A bill is `84.50`. Work out a 20% tip and print the total, rounded to 2 decimals with `round(number, 2)`.', T`bill = 84.50
`, T`bill = 84.50
total = bill * 1.2
print(round(total, 2))`, 'Bill plus 20% is the same as bill * 1.2. Then print(round(total, 2)).'),
  write('Split `500` seconds into minutes and leftover seconds. Print `8` and then `20`, using math and not typed answers.', T`seconds = 500
`, T`seconds = 500
print(seconds // 60)
print(seconds % 60)`, 'Whole minutes come from // 60. What is left comes from % 60.', '', [[/\/\//, 'Use // to get the whole minutes.'], [/%/, 'Use % to get the leftover seconds.']]),
 ]},
 { id: 'fstr', name: 'Shape your text', about: 'f-strings and text methods', tasks: [
  read('Drop values into a sentence', 'Put an `f` before the quotes and you can place any value inside curly braces. Text also has built-in actions, such as `.upper()`, `.strip()` and `.replace()`.', T`name = "Dana"
tickets = 3
print(f"{name} has {tickets} open tickets")
print("  spaced out  ".strip().upper())`),
  out('What does this print?', T`n = 4
print(f"{n} x 2 = {n * 2}")`, '4 x 2 = 8', 'Whatever is inside the braces is worked out first. Everything else is shown as typed.'),
  pick('What goes wrong here?', T`print("Hi {name}")`, ['It prints {name} as typed', 'It crashes', 'It prints nothing', 'It prints Hi'], 0, 'There is no f before the quotes, so the braces are ordinary characters.'),
  fill('Clean the extra spaces off the edges.', T`raw = "  invoice.pdf "
print(raw.___())`, ['strip', 'upper', 'clean'], 'strip', '.strip() removes spaces from both ends. There is no .clean() in Python.'),
  write('Print `Order 1042 ships Friday` using both variables in an f-string.', T`order = 1042
day = "Friday"
`, T`order = 1042
day = "Friday"
print(f"Order {order} ships {day}")`, 'print(f"Order {order} ships ...") and do the same for day.', '', [[/f["']/, 'Use an f-string: an f right before the quote.']]),
  write('Turn the messy title into a tidy file name: lowercase, no outer spaces, spaces replaced by `_`. It should print `q4_sales_report`.', T`title = "  Q4 Sales Report "
`, T`title = "  Q4 Sales Report "
print(title.strip().lower().replace(" ", "_"))`, 'You can chain actions: title.strip().lower().replace(" ", "_"). Strip first, or the edges become underscores.'),
 ]},
 { id: 'ifs', name: 'Make a decision', about: 'if, elif, else', tasks: [
  read('Run code only when something is true', '`if` checks a condition. Indented lines below it run only when the condition is true. `elif` tries another one, and `else` catches the rest. Compare with `==`, `!=`, `<`, `>`, `<=` and `>=`.', T`battery = 18
if battery < 20:
    print("Plug in soon")
elif battery < 50:
    print("Doing fine")
else:
    print("Plenty left")`),
  pick('Which one checks if x equals 10?', '', ['if x = 10:', 'if x == 10:', 'if x equals 10:', 'if (x => 10):'], 1, 'One = stores a value. Two == compare values.'),
  out('What does this print?', T`temp = 75
if temp > 70:
    print("warm")
elif temp > 60:
    print("mild")`, 'warm', 'Python stops at the first true branch, even though 75 is also over 60.'),
  order('Put the lines in order so it prints closed.', T`hour = 22
if hour < 21:
    print("open")
else:
    print("closed")`, 'else pairs with the if above it, and each body sits indented below its own header.'),
  write('Print `pass` if `score` is 70 or higher, and `retry` if it is not.', T`score = 70
`, T`score = 70
if score >= 70:
    print("pass")
else:
    print("retry")`, '70 itself counts, so use >= and not >.', '', [[/\bif\b/, 'Use an if statement.'], [/\belse\b/, 'Use else for the other case.']]),
  write('Shipping is free when the total is over 50 or the person is a member. Fix the condition so this prints `free`.', T`total = 30
member = True
if total > 50 and member:
    print("free")
else:
    print("paid")`, T`total = 30
member = True
if total > 50 or member:
    print("free")
else:
    print("paid")`, '`and` needs both sides true. Which word needs only one?', '', [[/\bor\b/, 'Join the two conditions with or.']]),
 ]},
]},
{ name: 'Lists and loops', goal: 'Handle many things at once', lessons: [
 { id: 'lists', name: 'Keep a list', about: 'Lists and positions', tasks: [
  read('One name, many values', 'Square brackets make a list. Positions start at 0, so the first item is `[0]`. Count from the end with negatives: `[-1]` is the last one. `.append()` adds to the end and `len()` counts.', T`tasks = ["email", "standup", "review"]
print(tasks[0])
print(tasks[-1])
tasks.append("deploy")
print(len(tasks))`),
  out('What does this print?', T`days = ["Mon", "Tue", "Wed"]
print(days[1])`, 'Tue', 'Counting starts at 0, so position 1 is the second item.'),
  pick('What happens here?', T`pets = ["cat", "dog"]
print(pets[2])`, ['Prints dog', 'Prints nothing', 'IndexError', 'Prints None'], 2, 'The positions are 0 and 1. There is no position 2.'),
  fill('Get the first two items.', T`nums = [5, 8, 13, 21]
print(nums[___])`, ['0:2', '1:2', '0:1'], '0:2', 'A slice starts at the first number and stops just before the second.'),
  write('Add `"bananas"` to the end of the list, then print how many items there are.', T`cart = ["eggs", "rice"]
`, T`cart = ["eggs", "rice"]
cart.append("bananas")
print(len(cart))`, 'cart.append("bananas") changes the list. Then print(len(cart)).', '\nprint(cart)'),
  write('Print the smallest number, the biggest number and the sum, each on its own line.', T`sales = [120, 95, 210, 180]
`, T`sales = [120, 95, 210, 180]
print(min(sales))
print(max(sales))
print(sum(sales))`, 'Python has min(), max() and sum() built in. Each one takes the list.'),
 ]},
 { id: 'for', name: 'Repeat for each', about: 'for loops', tasks: [
  read('Do the same thing to every item', '`for item in list:` takes the items one at a time. The indented lines run once for each. You choose the name after `for`.', T`for name in ["Ana", "Ben", "Chi"]:
    print(f"Invite sent to {name}")
print("Done")`),
  out('How many lines does this print? Type the number.', T`for x in [1, 2, 3]:
    print(x)
print("end")`, '4', 'Three from the loop. "end" is not indented, so it runs once, after the loop.'),
  out('What does this print?', T`total = 0
for n in [2, 3, 4]:
    total = total + n
print(total)`, '9', 'total grows 0, 2, 5, 9. It prints once because print sits outside the loop.'),
  order('Put the lines in order so each file gets a line.', T`files = ["a.txt", "b.txt"]
for f in files:
    print("Copied", f)`, 'The list comes first, then the loop, then the indented action.'),
  write('Print every price with 10% off, one per line. `100` should give `90.0`.', T`prices = [100, 50, 20]
`, T`prices = [100, 50, 20]
for p in prices:
    print(p * 0.9)`, 'Loop with for p in prices: and print p * 0.9 inside.', '', [[/\bfor\b/, 'Use a for loop.']]),
  write('Count how many words are longer than 4 letters, then print the count.', T`words = ["tea", "python", "code", "debug", "ship"]
count = 0
`, T`words = ["tea", "python", "code", "debug", "ship"]
count = 0
for w in words:
    if len(w) > 4:
        count += 1
print(count)`, 'Loop over words. Inside, if len(w) > 4: add 1 to count. Print after the loop.', '', [[/\bfor\b/, 'Use a for loop to check each word.']]),
 ]},
 { id: 'range', name: 'Count and wait', about: 'range() and while', tasks: [
  read('Two more ways to repeat', '`range(5)` gives 0 to 4, so it stops just before the number. `while` repeats as long as its condition stays true, so something inside must change or it never ends.', T`for i in range(3):
    print("step", i)

fuel = 3
while fuel > 0:
    print("fuel", fuel)
    fuel -= 1`),
  out('What is the last number printed?', T`for i in range(1, 6):
    print(i)`, '5', 'range stops before the second number, so 6 is never reached.'),
  pick('Why does this never stop?', T`n = 5
while n > 0:
    print(n)`, ['n never changes', 'while needs a list', 'print is indented', '5 is too big'], 0, 'n stays 5, so n > 0 is always true. Add n -= 1 inside. If you ever do this here, the app stops it for you.'),
  fill('Count down 3, 2, 1.', T`for i in range(3, 0, ___):
    print(i)`, ['-1', '1', '0'], '-1', 'The third number is the step. A negative step goes down.'),
  write('Print the even numbers from 2 to 10, one per line.', '', T`for n in range(2, 11, 2):
    print(n)`, 'range(start, stop, step). Start at 2, step by 2, and stop after 10, so use 11.', '', [[/\bfor\b|\bwhile\b/, 'Use a loop.']]),
  write('Savings start at 100 and double each month. Print how many months it takes to reach at least 1000.', T`savings = 100
months = 0
`, T`savings = 100
months = 0
while savings < 1000:
    savings *= 2
    months += 1
print(months)`, 'while savings < 1000: double savings and add 1 to months. Print months after the loop.', '', [[/\bwhile\b/, 'Use a while loop, because you do not know the count ahead of time.']]),
 ]},
 { id: 'dicts', name: 'Look things up', about: 'Dictionaries', tasks: [
  read('Find values by name, not position', 'A dictionary pairs a key with a value: `{"key": value}`. Read one with `d["key"]`. Use `.get("key", backup)` when the key may be missing, and `.items()` to loop over the pairs.', T`ages = {"Mia": 9, "Leo": 12}
print(ages["Leo"])
ages["Zoe"] = 7
print(ages.get("Sam", "not found"))
for name, age in ages.items():
    print(name, age)`),
  out('What does this print?', T`stock = {"pens": 4}
stock["pens"] = 10
print(stock["pens"])`, '10', 'Assigning to a key that exists replaces its value.'),
  pick('The key "blue" is not in the dictionary. Which line does not crash?', T`colors = {"red": 1}`, ['colors["blue"]', 'colors.blue', 'colors.get("blue", 0)', 'colors[blue]'], 2, '.get() returns the backup value. Square brackets raise a KeyError for a missing key.'),
  fill('Loop over names and prices together.', T`menu = {"taco": 3, "soup": 5}
for food, price in menu.___():
    print(food, price)`, ['items', 'keys', 'pairs'], 'items', '.items() hands you the key and the value together.'),
  write('Add `"status"` with the value `"closed"` to the ticket, then print `Ticket 88 is closed` using values from the dictionary.', T`ticket = {"id": 88}
`, T`ticket = {"id": 88}
ticket["status"] = "closed"
print(f"Ticket {ticket['id']} is {ticket['status']}")`, "Set ticket[\"status\"] = \"closed\". Inside a double-quoted f-string, use single quotes for keys: {ticket['id']}.", '\nprint(ticket["status"])'),
  write('Count the votes. Print a dictionary that looks like `{\'yes\': 3, \'no\': 1}`.', T`votes = ["yes", "no", "yes", "yes"]
counts = {}
`, T`votes = ["yes", "no", "yes", "yes"]
counts = {}
for v in votes:
    counts[v] = counts.get(v, 0) + 1
print(counts)`, 'For each vote: counts[v] = counts.get(v, 0) + 1. The 0 covers the first time you see it.', '', [[/\bfor\b/, 'Loop over the votes.']]),
 ]},
 { id: 'patterns', name: 'Filter and collect', about: 'Everyday loop patterns', tasks: [
  read('Three patterns cover most loops', 'Start with something empty, loop, and build it up. You can total a number, keep only the items you want, or remember the best one so far. `break` leaves a loop early.', T`orders = [40, 15, 90, 22]
big = []
for o in orders:
    if o > 30:
        big.append(o)
print(big)`),
  out('What does this print?', T`best = 0
for n in [4, 9, 2]:
    if n > best:
        best = n
print(best)`, '9', 'best is replaced only when a bigger number shows up.'),
  out('What does this print?', T`for n in [3, 8, 5]:
    if n > 6:
        print(n)
        break`, '8', '3 fails the check, 8 passes and prints, then break ends the loop.'),
  order('Put the lines in order to keep only the errors.', T`errors = []
for line in ["ok", "error 5", "ok"]:
    if "error" in line:
        errors.append(line)
print(errors)`, 'Start empty, loop, check, add, then print once at the end.'),
  write('Build a list of the email addresses that end in `.edu`, then print it.', T`emails = ["a@uh.edu", "b@mail.com", "c@rice.edu"]
`, T`emails = ["a@uh.edu", "b@mail.com", "c@rice.edu"]
edu = []
for e in emails:
    if e.endswith(".edu"):
        edu.append(e)
print(edu)`, 'Start with an empty list. Text has .endswith(".edu"), which is true or false.'),
  write('`enumerate()` gives you a counter with each item. Print `1. wake up`, `2. stretch`, `3. code`.', T`steps = ["wake up", "stretch", "code"]
for i, step in enumerate(steps):
    print(i, step)`, T`steps = ["wake up", "stretch", "code"]
for i, step in enumerate(steps, 1):
    print(f"{i}. {step}")`, 'enumerate(steps, 1) starts at 1. Then use an f-string to add the dot.'),
 ]},
]},
{ name: 'Build your own tools', goal: 'Functions, errors and modules', lessons: [
 { id: 'funcs', name: 'Write a function', about: 'def and return', tasks: [
  read('Name a piece of work and reuse it', '`def` makes a function. The names in brackets are its inputs. `return` hands a result back to whoever called it, and also ends the function.', T`def with_tax(price):
    return round(price * 1.0825, 2)

print(with_tax(100))
print(with_tax(20))`),
  out('What does this print?', T`def double(n):
    return n * 2

print(double(double(3)))`, '12', 'The inner call gives 6, then the outer call doubles that.'),
  pick('What does this print?', T`def add(a, b):
    a + b

print(add(2, 3))`, ['5', 'None', '0', 'It crashes'], 1, 'The function works out 5 but never returns it. With no return, Python hands back None.'),
  fill('Make the function give its answer back.', T`def area(w, h):
    ___ w * h

print(area(3, 4))`, ['return', 'print', 'give'], 'return', 'return sends the value back so other code can use it.'),
  write('Write a function `greet(name)` that returns `Welcome, Sam!` when the name is Sam.', T`def greet(name):
    pass
`, T`def greet(name):
    return f"Welcome, {name}!"`, 'Replace pass with a return and an f-string. Return it, do not print it.', '\nprint(greet("Sam"))\nprint(greet("Priya"))'),
  write('Write `is_weekend(day)` that returns `True` for `"Sat"` or `"Sun"`, and `False` for any other day.', '', T`def is_weekend(day):
    return day in ["Sat", "Sun"]`, 'day in ["Sat", "Sun"] is already True or False, so you can return it directly.', '\nprint(is_weekend("Sat"), is_weekend("Sun"), is_weekend("Tue"))'),
 ]},
 { id: 'args', name: 'Flexible inputs', about: 'Defaults and named inputs', tasks: [
  read('Give inputs a sensible default', 'A default such as `size="M"` is used when the caller leaves that input out. Callers can also name the inputs, which makes a call easier to read.', T`def order(item, size="M", qty=1):
    return f"{qty} x {item} ({size})"

print(order("shirt"))
print(order("shirt", qty=3))
print(order("shirt", "L"))`),
  out('What does this print?', T`def power(n, p=2):
    return n ** p

print(power(5))`, '25', 'p was left out, so it uses 2.'),
  pick('Which definition is allowed?', '', ['def f(a=1, b):', 'def f(a, b=1):', 'def f(a b):', 'def f[a, b]:'], 1, 'Inputs with defaults go after the ones without.'),
  out('What does this print?', T`x = 1
def change():
    x = 99
change()
print(x)`, '1', 'The x inside the function is separate. It disappears when the function ends.'),
  write('Write `label(text, width=10)` that returns the text centered with dashes. Use `text.center(width, "-")`.', '', T`def label(text, width=10):
    return text.center(width, "-")`, 'def label(text, width=10): then return text.center(width, "-").', '\nprint(label("hi"))\nprint(label("menu", 12))'),
  write('Write `average(numbers)`. Return `0` for an empty list so it never divides by zero.', '', T`def average(numbers):
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)`, 'An empty list counts as false: if not numbers: return 0. After that, sum divided by len.', '\nprint(average([4, 6, 8]))\nprint(average([]))'),
 ]},
 { id: 'errors', name: 'Handle problems', about: 'try and except', tasks: [
  read('Expect things to go wrong', 'When Python hits a problem it raises an error and stops. Put risky code in `try` and say what to do in `except`. Name the error you expect, so that surprises still show up.', T`def to_number(text):
    try:
        return int(text)
    except ValueError:
        return None

print(to_number("42"))
print(to_number("forty"))`),
  pick('Which error does this raise?', T`int("ten")`, ['TypeError', 'ValueError', 'NameError', 'SyntaxError'], 1, 'Text is a fine type for int(), but this text is not a number, so the value is the problem.'),
  out('What does this print?', T`try:
    print(10 / 0)
except ZeroDivisionError:
    print("no")`, 'no', 'The division fails before print can run, so Python jumps to except.'),
  pick('What is the first thing to read in an error message?', '', ['The first line', 'The last line', 'The file path', 'The time'], 1, 'The last line names the error and says why. The lines above it show where it happened.'),
  write('Make this safe. If the key is missing, print `no email on file`.', T`user = {"name": "Kai"}
print(user["email"])`, T`user = {"name": "Kai"}
try:
    print(user["email"])
except KeyError:
    print("no email on file")`, 'Wrap the print in try:, then add except KeyError: with the message.'),
  write('Add up the values that are numbers and skip the rest. Print the total.', T`values = ["10", "oops", "5", "", "7"]
total = 0
`, T`values = ["10", "oops", "5", "", "7"]
total = 0
for v in values:
    try:
        total += int(v)
    except ValueError:
        pass
print(total)`, 'Put try/except inside the loop. In except ValueError, write pass to move on.'),
 ]},
 { id: 'parse', name: 'Take text apart', about: 'split and join', tasks: [
  read('Turn a line of text into data', '`.split(",")` cuts text into a list. `",".join(list)` glues a list back together. With no input, `.split()` cuts on any spaces.', T`row = "2026-12-01,Rent,1200"
date, name, amount = row.split(",")
print(name)
print(int(amount) + 50)
print(" | ".join(["a", "b", "c"]))`),
  out('What does this print?', T`print(len("the cat sat".split()))`, '3', 'Splitting on spaces gives a list of three words.'),
  pick('What does this print?', T`a, b = "4,5".split(",")
print(a + b)`, ['9', '45', '4,5', 'It crashes'], 1, 'split gives text, and adding text joins it. Use int() first when you want math.'),
  fill('Join the words with dashes.', T`parts = ["my", "blog", "post"]
print(___.join(parts))`, ['"-"', 'parts', '-'], '"-"', 'The glue goes first, as text, then .join(list).'),
  write('Print only the domain of this email address: `example.com`.', T`email = "sam@example.com"
`, T`email = "sam@example.com"
print(email.split("@")[1])`, 'Split on "@" and take position 1.', '', [[/split|find|index|partition/, 'Take it from the variable with .split("@").']]),
  write('Turn each line into `name: score`, printed one per line. Lines come from `text.split("\\n")`.', T`text = """ana,91
ben,78
chi,85"""
`, T`text = """ana,91
ben,78
chi,85"""
for line in text.split("\n"):
    name, score = line.split(",")
    print(f"{name}: {score}")`, 'Loop over text.split("\\n"). For each line, split on the comma into name and score.'),
 ]},
 { id: 'mods', name: 'Borrow code', about: 'import and the standard library', tasks: [
  read('Python comes with tools ready to use', '`import` loads a module, which is a file of code someone already wrote. Then call what is inside with a dot. `from x import y` brings in one piece.', T`import math
from random import choice

print(math.ceil(4.1))
print(math.pi)
print(choice(["heads", "tails"]))`),
  out('What does this print?', T`import math
print(math.floor(9.99))`, '9', 'floor goes down to the whole number below.'),
  pick('Which line fixes this?', T`print(sqrt(16))`, ['import sqrt', 'from math import sqrt', 'math import sqrt', 'include math'], 1, 'sqrt lives inside math, so name the module and then the piece you want.'),
  order('Put the lines in order.', T`import random
random.seed(7)
n = random.randint(1, 6)
print(1 <= n <= 6)`, 'Import first. A seed makes random repeatable, so set it before you ask for a number.'),
  write('You need boxes that hold 12 each. Print how many boxes `100` items need, using `math.ceil`.', T`items = 100
`, T`import math
items = 100
print(math.ceil(items / 12))`, 'import math at the top. 100 / 12 is 8.33, and ceil rounds up.', '', [[/import/, 'Import the math module.']]),
  write('Write `make_code(length)` that returns a string of random digits of that length.', T`import random
`, T`import random
def make_code(length):
    code = ""
    for i in range(length):
        code += str(random.randint(0, 9))
    return code`, 'Start with "", loop range(length) times, and add str(random.randint(0, 9)) each time.', '\nc = make_code(6)\nprint(len(c), c.isdigit(), len(make_code(3)))'),
 ]},
]},
{ name: 'Real programs', goal: 'Work with data like a pro', lessons: [
 { id: 'comp', name: 'One-line lists', about: 'List comprehensions', tasks: [
  read('Build a list in a single line', '`[thing for item in list if condition]` is the filter-and-collect loop in one line. Read it from the middle: for each item, if this is true, keep that.', T`temps_f = [68, 95, 101]
temps_c = [round((f - 32) * 5 / 9) for f in temps_f]
hot = [f for f in temps_f if f > 90]
print(temps_c)
print(hot)`),
  out('What does this print?', T`print([n * n for n in range(4)])`, '[0, 1, 4, 9]', 'range(4) is 0, 1, 2, 3, and each one is squared.'),
  fill('Keep only the short words.', T`words = ["go", "python", "ai"]
print([w for w in words ___ len(w) < 3])`, ['if', 'when', 'and'], 'if', 'The filter goes at the end and starts with if.'),
  pick('When is a plain loop the better choice?', '', ['When the list is short', 'When there are several steps for each item', 'When the items are text', 'Never'], 1, 'If it no longer reads easily on one line, use a normal loop. Readable beats short.'),
  write('Make a list of the names in uppercase with a comprehension, then print it.', T`names = ["ivy", "omar"]
`, T`names = ["ivy", "omar"]
print([n.upper() for n in names])`, '[n.upper() for n in names]', '', [[/\[.+for.+in.+\]/s, 'Write it as a comprehension inside square brackets.']]),
  write('Print a list of the prices as numbers, leaving out anything over 50.', T`raw = ["19", "75", "42"]
`, T`raw = ["19", "75", "42"]
print([int(p) for p in raw if int(p) <= 50])`, 'Use int(p) in both places: for the value you keep and inside the if.', '', [[/\[.+for.+in.+\]/s, 'Write it as a comprehension inside square brackets.']]),
 ]},
 { id: 'sort', name: 'Put it in order', about: 'sorted() and lambda', tasks: [
  read('Sort by whatever matters', '`sorted(list)` gives back a new, ordered list. Add `reverse=True` to flip it. `key` says what to compare, and `lambda` is a tiny function written on the spot.', T`people = [("Ana", 31), ("Ben", 24), ("Chi", 40)]
print(sorted([3, 1, 2]))
print(sorted(people, key=lambda p: p[1]))
print(sorted(people, key=lambda p: p[1], reverse=True)[0])`),
  out('What does this print?', T`print(sorted([5, 2, 9], reverse=True)[0])`, '9', 'Reversed means biggest first, and [0] takes the first one.'),
  pick('What does this print?', T`nums = [3, 1, 2]
sorted(nums)
print(nums)`, ['[1, 2, 3]', '[3, 1, 2]', '[3, 2, 1]', 'None'], 1, 'sorted() makes a new list and leaves the original alone. Save the result or use nums.sort().'),
  fill('Sort the words by length.', T`words = ["banana", "fig", "plum"]
print(sorted(words, key=___))`, ['len', 'len()', '"len"'], 'len', 'Pass the function itself, with no brackets. Python calls it for each word.'),
  write('Print the names of the top two scorers as a list, best first.', T`scores = {"Ana": 82, "Ben": 95, "Chi": 90}
`, T`scores = {"Ana": 82, "Ben": 95, "Chi": 90}
print(sorted(scores, key=lambda n: scores[n], reverse=True)[:2])`, 'Sorting a dictionary sorts its keys. Use key=lambda n: scores[n], reverse=True, then take [:2].'),
  write('Sort the tickets by priority, with 1 first, and print each title on its own line.', T`tickets = [
    {"title": "Typo", "priority": 3},
    {"title": "Site down", "priority": 1},
    {"title": "Slow login", "priority": 2},
]
`, T`tickets = [
    {"title": "Typo", "priority": 3},
    {"title": "Site down", "priority": 1},
    {"title": "Slow login", "priority": 2},
]
for t in sorted(tickets, key=lambda t: t["priority"]):
    print(t["title"])`, 'Loop over sorted(tickets, key=lambda t: t["priority"]).'),
 ]},
 { id: 'json', name: 'Speak JSON', about: 'Data from apps and APIs', tasks: [
  read('The format apps use to talk', 'JSON looks like Python dictionaries and lists, but it arrives as text. `json.loads()` turns that text into Python data. `json.dumps()` turns Python data back into text.', T`import json
text = '{"user": "mia", "tags": ["new", "vip"]}'
data = json.loads(text)
print(data["user"])
print(data["tags"][0])`),
  out('What does this print?', T`data = {"items": [{"name": "pen"}, {"name": "cup"}]}
print(data["items"][1]["name"])`, 'cup', 'Go one step at a time: the list, its second item, then that item\'s name.'),
  pick('What does json.loads() give you here?', T`json.loads('[1, 2, 3]')`, ['Text', 'A list', 'A dictionary', 'A file'], 1, 'Square brackets in JSON become a Python list.'),
  fill('Turn the text into Python data.', T`import json
reply = '{"ok": true}'
data = json.___(reply)
print(data["ok"])`, ['loads', 'dumps', 'open'], 'loads', 'loads means load from a string. Notice JSON true becomes Python True.'),
  write('Print the temperature from this reply.', T`import json
reply = '{"city": "Houston", "now": {"temp": 71, "sky": "clear"}}'
`, T`import json
reply = '{"city": "Houston", "now": {"temp": 71, "sky": "clear"}}'
data = json.loads(reply)
print(data["now"]["temp"])`, 'Load it first. Then data["now"] is a dictionary, and "temp" is inside it.', '', [[/loads/, 'Use json.loads() to read the reply.']]),
  write('Print the total number of tokens used across all the calls.', T`import json
log = '[{"model": "small", "tokens": 120}, {"model": "big", "tokens": 900}, {"model": "small", "tokens": 80}]'
`, T`import json
log = '[{"model": "small", "tokens": 120}, {"model": "big", "tokens": 900}, {"model": "small", "tokens": 80}]'
print(sum([c["tokens"] for c in json.loads(log)]))`, 'json.loads(log) is a list of dictionaries. Add up c["tokens"] for each one.'),
 ]},
 { id: 'classes', name: 'Model a thing', about: 'Classes and objects', tasks: [
  read('Keep data and actions together', 'A class is a blueprint. `__init__` runs when you make a new object, and `self` is that object. Functions inside a class are called methods.', T`class Timer:
    def __init__(self, minutes):
        self.minutes = minutes

    def add(self, more):
        self.minutes += more

t = Timer(25)
t.add(5)
print(t.minutes)`),
  out('What does this print?', T`class Dog:
    def __init__(self, name):
        self.name = name

a = Dog("Rex")
b = Dog("Fig")
print(a.name)`, 'Rex', 'Each object keeps its own data, so making b does not change a.'),
  pick('What is self?', '', ['The class name', 'The object the method was called on', 'A keyword that means global', 'The first item in a list'], 1, 'In t.add(5), self is t. Python passes it in for you.'),
  fill('Store the price on the object.', T`class Item:
    def __init__(self, price):
        ___ = price

print(Item(5).price)`, ['self.price', 'price', 'Item.price()'], 'self.price', 'Without self. the value would vanish when __init__ ends.'),
  write('Add a method `withdraw(amount)` that lowers the balance.', T`class Account:
    def __init__(self, balance):
        self.balance = balance
`, T`class Account:
    def __init__(self, balance):
        self.balance = balance

    def withdraw(self, amount):
        self.balance -= amount`, 'Indent def withdraw(self, amount): to line up with __init__, then change self.balance.', '\na = Account(100)\na.withdraw(30)\na.withdraw(5)\nprint(a.balance)'),
  write('Write a class `Playlist` that starts empty, with `add(song)` and `count()`, where count returns how many songs there are.', '', T`class Playlist:
    def __init__(self):
        self.songs = []

    def add(self, song):
        self.songs.append(song)

    def count(self):
        return len(self.songs)`, 'Set self.songs = [] in __init__. add appends to it, and count returns len(self.songs).', '\np = Playlist()\nprint(p.count())\np.add("a")\np.add("b")\nprint(p.count())'),
 ]},
 { id: 'debug', name: 'Fix it yourself', about: 'Debugging habits', tasks: [
  read('Bugs give you clues', 'Read the last line of the error, go to the line number it names, and print what the variables hold just before it. Change one thing at a time, then run it again.', T`def total(items):
    t = 0
    for i in items:
        print("adding", i)   # a clue while you look
        t += i
    return t

print(total([3, 4]))`),
  pick('The error says: NameError: name \'totl\' is not defined. What do you check first?', '', ['The internet connection', 'The spelling of the name', 'The Python version', 'The list length'], 1, 'NameError nearly always means a typo, or using a name before it exists.'),
  write('This should print `15`, but it prints `5`. Fix it.', T`def add_all(nums):
    total = 0
    for n in nums:
        total = n
    return total

print(add_all([4, 6, 5]))`, T`def add_all(nums):
    total = 0
    for n in nums:
        total += n
    return total

print(add_all([4, 6, 5]))`, 'total is replaced on every pass. It should grow.', '\nprint(add_all([1, 1]))'),
  write('This should print `[2, 4]`, but it gives up too early. Fix it.', T`def evens(nums):
    found = []
    for n in nums:
        if n % 2 == 0:
            found.append(n)
        return found

print(evens([1, 2, 3, 4]))`, T`def evens(nums):
    found = []
    for n in nums:
        if n % 2 == 0:
            found.append(n)
    return found

print(evens([1, 2, 3, 4]))`, 'return ends the function. Look at how far it is indented.', '\nprint(evens([8, 10]))'),
  write('This crashes with a TypeError. Fix it so it prints `You owe 45 dollars`.', T`owed = 45
print("You owe " + owed + " dollars")`, T`owed = 45
print(f"You owe {owed} dollars")`, 'You cannot add text to a number with +. Use an f-string or str(owed).'),
  write('Last one. Write `summary(nums)` that returns a dictionary with `"count"`, `"max"` and `"avg"`.', '', T`def summary(nums):
    return {"count": len(nums), "max": max(nums), "avg": sum(nums) / len(nums)}`, 'Return {"count": len(nums), "max": max(nums), "avg": ...}.', '\ns = summary([2, 4, 9])\nprint(s["count"], s["max"], s["avg"])'),
 ]},
]},
];

/* Projects: each step carries your code forward from the step before. */
const PROJECTS = [
{ id: 'quest', name: 'Text adventure', icon: 'map', goal: 'build', after: 3, about: 'A small game with rooms, moves and a treasure to find.', steps: [
  write('Describe the world. Make a dictionary `rooms` where `"hall"` leads to `{"north": "library"}` and `"library"` leads to `{"south": "hall", "east": "vault"}`. Give `"vault"` an empty dictionary.', T`rooms = {
    "hall": {"north": "library"},
}
`, T`rooms = {
    "hall": {"north": "library"},
    "library": {"south": "hall", "east": "vault"},
    "vault": {},
}
`, 'Add two more keys. Each value is its own dictionary of direction: room.', '\nprint(rooms["hall"]["north"], rooms["library"]["east"], rooms["library"]["south"], rooms["vault"])'),
  write('Write `move(room, direction)`. Return the new room, or the same room if there is no door that way.', null, T`rooms = {
    "hall": {"north": "library"},
    "library": {"south": "hall", "east": "vault"},
    "vault": {},
}

def move(room, direction):
    return rooms[room].get(direction, room)
`, 'rooms[room] is the set of doors. .get(direction, room) falls back to where you are.', '\nprint(move("hall", "north"), move("hall", "west"), move("library", "east"))'),
  write('Write `play(moves)`. Start in `"hall"`, make each move, print `You are in the library` after each one, and return the final room.', null, T`rooms = {
    "hall": {"north": "library"},
    "library": {"south": "hall", "east": "vault"},
    "vault": {},
}

def move(room, direction):
    return rooms[room].get(direction, room)

def play(moves):
    room = "hall"
    for m in moves:
        room = move(room, m)
        print(f"You are in the {room}")
    return room
`, 'Keep the current room in a variable and update it inside the loop.', '\nprint(play(["west", "north", "east"]))'),
  write('Add the ending. When the player reaches `"vault"`, print `You found the treasure!` and stop taking moves.', null, T`rooms = {
    "hall": {"north": "library"},
    "library": {"south": "hall", "east": "vault"},
    "vault": {},
}

def move(room, direction):
    return rooms[room].get(direction, room)

def play(moves):
    room = "hall"
    for m in moves:
        room = move(room, m)
        print(f"You are in the {room}")
        if room == "vault":
            print("You found the treasure!")
            break
    return room
`, 'Inside the loop, check if room == "vault": print the message and break.', '\nprint(play(["north", "east", "south"]))\nprint(play(["north"]))'),
 ]},
{ id: 'renamer', name: 'File tidier', icon: 'folder', goal: 'automate', after: 3, about: 'Turn messy file names into clean, sorted ones.', steps: [
  write('Write `clean(name)` that trims spaces, lowercases, and swaps spaces for `-`.', T`def clean(name):
    return name
`, T`def clean(name):
    return name.strip().lower().replace(" ", "-")
`, 'Chain .strip(), .lower() and .replace(" ", "-").', '\nprint(clean(" Budget FINAL.xlsx"))\nprint(clean("Trip Photo.JPG "))'),
  write('Write `folder_for(name)`. Return `"images"` for `.jpg` or `.png`, `"docs"` for `.pdf` or `.docx`, and `"other"` for the rest.', null, T`def clean(name):
    return name.strip().lower().replace(" ", "-")

def folder_for(name):
    ext = name.split(".")[-1]
    if ext in ["jpg", "png"]:
        return "images"
    if ext in ["pdf", "docx"]:
        return "docs"
    return "other"
`, 'name.split(".")[-1] is the ending. Then check it against two lists.', '\nprint(folder_for("a.jpg"), folder_for("b.png"), folder_for("c.pdf"), folder_for("d.docx"), folder_for("e.zip"))'),
  write('Write `plan(files)`. Return a list of new paths such as `images/trip.jpg`, in alphabetical order.', null, T`def clean(name):
    return name.strip().lower().replace(" ", "-")

def folder_for(name):
    ext = name.split(".")[-1]
    if ext in ["jpg", "png"]:
        return "images"
    if ext in ["pdf", "docx"]:
        return "docs"
    return "other"

def plan(files):
    paths = []
    for f in files:
        name = clean(f)
        paths.append(f"{folder_for(name)}/{name}")
    return sorted(paths)
`, 'Clean each name first, then build f"{folder}/{name}". Return sorted(...) at the end.', '\nprint(plan(["Trip.JPG", " My CV.pdf", "app.zip"]))'),
  write('Two files can end up with the same name. Skip any path that is already in the list.', null, T`def clean(name):
    return name.strip().lower().replace(" ", "-")

def folder_for(name):
    ext = name.split(".")[-1]
    if ext in ["jpg", "png"]:
        return "images"
    if ext in ["pdf", "docx"]:
        return "docs"
    return "other"

def plan(files):
    paths = []
    for f in files:
        name = clean(f)
        path = f"{folder_for(name)}/{name}"
        if path not in paths:
            paths.append(path)
    return sorted(paths)
`, 'Save the path in a variable, then: if path not in paths: append it.', '\nprint(plan(["Trip.JPG", "trip.jpg ", "a.txt"]))'),
 ]},
{ id: 'spend', name: 'Spending report', icon: 'chart', goal: 'data', after: 4, about: 'Read rows of data, total them and draw a text chart.', steps: [
  write('Write `load(text)` that turns each line into a dictionary with `"what"` and `"cost"`, where cost is an `int`.', T`data = """food,40
gas,30
food,25
fun,15"""
`, T`data = """food,40
gas,30
food,25
fun,15"""

def load(text):
    rows = []
    for line in text.split("\n"):
        what, cost = line.split(",")
        rows.append({"what": what, "cost": int(cost)})
    return rows
`, 'Loop over text.split("\\n"), split each line on the comma, and append a dictionary.', '\nr = load(data)\nprint(len(r), r[0]["what"], r[0]["cost"] + 1)'),
  write('Write `totals(rows)` that returns a dictionary of category to total.', null, T`data = """food,40
gas,30
food,25
fun,15"""

def load(text):
    rows = []
    for line in text.split("\n"):
        what, cost = line.split(",")
        rows.append({"what": what, "cost": int(cost)})
    return rows

def totals(rows):
    t = {}
    for r in rows:
        t[r["what"]] = t.get(r["what"], 0) + r["cost"]
    return t
`, 'The counting pattern again: t[key] = t.get(key, 0) + cost.', '\nt = totals(load(data))\nprint(t["food"], t["gas"], t["fun"])'),
  write('Write `ranked(t)` that returns a list of `(category, total)` pairs, biggest first.', null, T`data = """food,40
gas,30
food,25
fun,15"""

def load(text):
    rows = []
    for line in text.split("\n"):
        what, cost = line.split(",")
        rows.append({"what": what, "cost": int(cost)})
    return rows

def totals(rows):
    t = {}
    for r in rows:
        t[r["what"]] = t.get(r["what"], 0) + r["cost"]
    return t

def ranked(t):
    return sorted(t.items(), key=lambda p: p[1], reverse=True)
`, 't.items() gives you pairs. Sort them with key=lambda p: p[1].', '\nfor pair in ranked(totals(load(data))):\n    print(pair[0], pair[1])'),
  write('Write `report(text)` that prints one bar per category, with one `#` for every 5 spent, such as `food #############`.', null, T`data = """food,40
gas,30
food,25
fun,15"""

def load(text):
    rows = []
    for line in text.split("\n"):
        what, cost = line.split(",")
        rows.append({"what": what, "cost": int(cost)})
    return rows

def totals(rows):
    t = {}
    for r in rows:
        t[r["what"]] = t.get(r["what"], 0) + r["cost"]
    return t

def ranked(t):
    return sorted(t.items(), key=lambda p: p[1], reverse=True)

def report(text):
    for what, cost in ranked(totals(load(text))):
        print(what, "#" * (cost // 5))
`, 'Text can be multiplied: "#" * 3 is "###". Use cost // 5 for the count.', '\nreport(data)'),
 ]},
{ id: 'meter', name: 'AI cost meter', icon: 'spark', goal: 'ai', after: 4, about: 'Read a log of AI calls and warn when it goes over budget.', steps: [
  write('Prices are in dollars per million tokens, and these are made up. Write `cost(call)` that returns tokens times the price for that model, divided by 1,000,000.', T`prices = {"small": 1, "big": 10}
`, T`prices = {"small": 1, "big": 10}

def cost(call):
    return call["tokens"] * prices[call["model"]] / 1000000
`, 'call["model"] is the key you look up in prices.', '\nprint(cost({"model": "big", "tokens": 500000}))\nprint(cost({"model": "small", "tokens": 500000}))'),
  write('Write `load(text)`. Read the JSON and return the list of calls, or an empty list if the text is not valid JSON. A bad file raises `ValueError`.', null, T`import json
prices = {"small": 1, "big": 10}

def cost(call):
    return call["tokens"] * prices[call["model"]] / 1000000

def load(text):
    try:
        return json.loads(text)
    except ValueError:
        return []
`, 'Import json. Put return json.loads(text) in try, and return [] in except ValueError.', '\nprint(len(load(\'[{"model": "big", "tokens": 5}]\')))\nprint(load("not json"))'),
  write('Write a class `Meter`. It starts with a `budget` and `spent = 0`. Its method `add(call)` adds the cost of a call.', null, T`import json
prices = {"small": 1, "big": 10}

def cost(call):
    return call["tokens"] * prices[call["model"]] / 1000000

def load(text):
    try:
        return json.loads(text)
    except ValueError:
        return []

class Meter:
    def __init__(self, budget):
        self.budget = budget
        self.spent = 0

    def add(self, call):
        self.spent += cost(call)
`, '__init__(self, budget) sets both values. add(self, call) does self.spent += cost(call).', '\nm = Meter(8)\nm.add({"model": "big", "tokens": 500000})\nm.add({"model": "small", "tokens": 500000})\nprint(m.budget, m.spent)'),
  write('Add a method `status()`. Return `over budget` when spent is more than the budget, or a message like `$2.50 left` when it is not. `{x:.2f}` shows two decimals.', null, T`import json
prices = {"small": 1, "big": 10}

def cost(call):
    return call["tokens"] * prices[call["model"]] / 1000000

def load(text):
    try:
        return json.loads(text)
    except ValueError:
        return []

class Meter:
    def __init__(self, budget):
        self.budget = budget
        self.spent = 0

    def add(self, call):
        self.spent += cost(call)

    def status(self):
        if self.spent > self.budget:
            return "over budget"
        return f"\${self.budget - self.spent:.2f} left"
`.replace('\\$', '$'), 'Compare self.spent with self.budget. For the message: f"${self.budget - self.spent:.2f} left".', '\nm = Meter(8)\nm.add({"model": "big", "tokens": 550000})\nprint(m.status())\nm.add({"model": "big", "tokens": 550000})\nprint(m.status())'),
 ]},
{ id: 'triage', name: 'Work problem sorter', icon: 'chart', goal: 'work', after: 3, about: 'Turn a pasted list of problems into what to do first and a count for each app.', use: 'To use it at work, open it in the Sandbox and swap the lines at the top for your own, one problem per line. Change the watch list to the words that mean trouble for you. It runs only on this device, but leave out names and private details anyway.', steps: [
  write("Each line is an app, then a comma and a space, then the problem. Write `load(text)` that returns a list of dictionaries with the keys `app` and `problem`.", T`tickets = """Portal, login page is down
Reports, export is slow
Portal, cannot reset password
Search, results out of order
Portal, new user cannot sign in"""
`, T`tickets = """Portal, login page is down
Reports, export is slow
Portal, cannot reset password
Search, results out of order
Portal, new user cannot sign in"""

def load(text):
    rows = []
    for line in text.split("\n"):
        app, problem = line.split(", ")
        rows.append({"app": app, "problem": problem})
    return rows
`, "Split the text into lines, then split each line at a comma and a space. Append one dictionary per line.", "\nrows = load(tickets)\nprint(len(rows))\nprint(rows[0][\"app\"], \"/\", rows[0][\"problem\"])"),
  write("Make a list called `watch` with the words `down` and `cannot`. Then write `is_urgent(row)` that returns `True` when the problem has any of those words in it.", null, T`tickets = """Portal, login page is down
Reports, export is slow
Portal, cannot reset password
Search, results out of order
Portal, new user cannot sign in"""

watch = ["down", "cannot"]

def load(text):
    rows = []
    for line in text.split("\n"):
        app, problem = line.split(", ")
        rows.append({"app": app, "problem": problem})
    return rows

def is_urgent(row):
    for word in watch:
        if word in row["problem"]:
            return True
    return False
`, "Loop over watch. If the word is in row[\"problem\"], return True. After the loop, return False.", "\nfor r in load(tickets):\n    print(r[\"app\"], is_urgent(r))"),
  write("Write `counts(rows)` that returns a dictionary with how many problems each app has.", null, T`tickets = """Portal, login page is down
Reports, export is slow
Portal, cannot reset password
Search, results out of order
Portal, new user cannot sign in"""

watch = ["down", "cannot"]

def load(text):
    rows = []
    for line in text.split("\n"):
        app, problem = line.split(", ")
        rows.append({"app": app, "problem": problem})
    return rows

def is_urgent(row):
    for word in watch:
        if word in row["problem"]:
            return True
    return False

def counts(rows):
    c = {}
    for r in rows:
        c[r["app"]] = c.get(r["app"], 0) + 1
    return c
`, "Start with c = {}. For each row: c[r[\"app\"]] = c.get(r[\"app\"], 0) + 1.", "\nc = counts(load(tickets))\nprint(c[\"Portal\"], c[\"Reports\"], c[\"Search\"])"),
  write("Write `summary(text)`. Print `Do first`, then each urgent problem like `- Portal: login page is down`. Then print `Totals`, and each app like `- Portal: 3`, biggest first.", null, T`tickets = """Portal, login page is down
Reports, export is slow
Portal, cannot reset password
Search, results out of order
Portal, new user cannot sign in"""

watch = ["down", "cannot"]

def load(text):
    rows = []
    for line in text.split("\n"):
        app, problem = line.split(", ")
        rows.append({"app": app, "problem": problem})
    return rows

def is_urgent(row):
    for word in watch:
        if word in row["problem"]:
            return True
    return False

def counts(rows):
    c = {}
    for r in rows:
        c[r["app"]] = c.get(r["app"], 0) + 1
    return c

def summary(text):
    rows = load(text)
    print("Do first")
    for r in rows:
        if is_urgent(r):
            print("-", r["app"] + ":", r["problem"])
    print("Totals")
    for app, n in sorted(counts(rows).items(), key=lambda p: p[1], reverse=True):
        print("-", app + ":", n)
`, "Load the rows once. Loop to print the urgent ones, then loop over sorted(counts(rows).items(), key=lambda p: p[1], reverse=True).", "\nsummary(tickets)"),
 ]},
];
if (typeof module !== 'undefined') module.exports = { WEEKS, PROJECTS };
