// Plain words for the compiler messages that beginners meet most.
const RULES = [
  [/';' expected/, 'A semicolon is missing, often at the end of the line **before**.'],
  [/cannot find symbol[\s\S]*symbol:\s+class (\w+)/, (m) => `Java does not know the class \`${m[1]}\`. Is it a typo, or is the import missing?`],
  [/cannot find symbol[\s\S]*symbol:\s+method (\w+)/, (m) => `There is no method \`${m[1]}\` here. Check the spelling, the capital letters and the arguments.`],
  [/cannot find symbol[\s\S]*symbol:\s+variable (\w+)/, (m) => `Java does not know \`${m[1]}\`. Is it a typo, or was it created inside other braces?`],
  [/cannot find symbol/, 'Java does not know this name. Check the spelling, capital letters and imports.'],
  [/incompatible types: possible lossy conversion/, 'You put a bigger number type into a smaller one. Java wants you to say that you mean it.'],
  [/incompatible types: String cannot be converted to int/, 'This is text, not a number. `Integer.parseInt(text)` converts it.'],
  [/incompatible types: (\S+) cannot be converted to (\S+)/, (m) => `Here Java needs \`${m[2]}\`, but it got \`${m[1]}\`.`],
  [/incompatible types/, 'The type on the right does not fit the type on the left.'],
  [/missing return statement/, 'The method promises a result. One path through it returns nothing.'],
  [/might not have been initialized/, 'The variable may still be empty here. Give it a value first.'],
  [/unreported exception (\w+)/, (m) => `This line can throw \`${m[1]}\`. Catch it, or add \`throws\` to the method.`],
  [/reached end of file while parsing/, 'A closing brace `}` is missing.'],
  [/class, interface, enum, or record expected/, 'There is probably one closing brace `}` too many.'],
  [/unclosed string literal/, 'A closing quote `"` is missing.'],
  [/cannot be referenced from a static context/, 'You need an object first: `new Something().method()`.'],
  [/already defined/, 'This name exists already. Choose another name, or remove the type to change the old variable.'],
  [/not a statement/, 'This line does nothing on its own. Is a call, `=` or `return` missing?'],
  [/is not abstract and does not override/, 'The class promises an interface, but one of its methods is missing.'],
  [/has private access/, 'This field is private. Use a method of the class.'],
  [/illegal start of expression/, 'Java did not expect this here. Look for a missing brace or bracket just above.'],
  [/bad operand types/, 'These two types do not work with this operator.'],
  [/ran for too long/, 'This program never ends. Which line in the loop should make the condition false one day? Open **Step by step** to watch it go round.'],
  [/no main method/, 'Java starts at `void main()`, and it is not there. Put it back.'],
  [/cannot be applied to given types/, 'The call and the method do not fit together. Compare the number of values, their order and their types.'],
  [/unexpected return value/, 'This method is `void`, so it gives nothing back. Write the type of the result instead of `void`.'],
  [/'void' type not allowed/, 'This method gives nothing back, so there is nothing to print or to store.'],
  [/NumberFormatException/, '`parseInt` got something that is not a whole number.'],
  [/ArithmeticException/, 'You divided by 0. Ask first if the number is 0.'],
  [/IndexOutOfBounds/, 'You asked for a place that does not exist. With 3 items the places are 0, 1 and 2.'],
  [/StackOverflow/, 'The method calls itself and never stops. Which case should end it?'],
  [/UnsupportedOperationException/, 'This list cannot change. Copy it first: `new ArrayList<>(...)`.'],
  [/ConcurrentModification/, 'The list changed while you were walking through it. Build a new list instead.'],
  // SQL
  [/no such column: (\S+)/, (m) => `There is no column \`${m[1]}\`. Check the spelling. Text needs **single** quotes: \`'${m[1]}'\`.`],
  [/no such table: (\S+)/, (m) => `There is no table \`${m[1]}\`. Check the spelling.`],
  [/ambiguous column name: (\S+)/, (m) => `Two tables have a column \`${m[1]}\`. Say which one you mean, for example \`s.${m[1]}\`.`],
  [/near "(.+?)": syntax error/, (m) => `SQL stopped reading at \`${m[1]}\`. The mistake is there, or just before it. The order is: SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.`],
  [/incomplete input/, 'The query stops too early. Is a word, a bracket or a value missing at the end?'],
  [/misuse of aggregate/, '`COUNT` and `SUM` work on a whole pile, so they cannot stand in `WHERE`. Put them in `HAVING`, after `GROUP BY`.'],
  [/unrecognized token/, 'There is a character that SQL does not know. Often a closing quote `\'` is missing.'],
  [/NullPointerException/, 'Something was `null`, and you called a method on it. The line number tells you where.'],
];
export function explainError(text = '') {
  for (const [re, say] of RULES) {
    const m = text.match(re);
    if (m) return typeof say === 'function' ? say(m) : say;
  }
  return '';
}
