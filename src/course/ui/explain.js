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
  [/NullPointerException/, 'Something was `null`, and you called a method on it. The line number tells you where.'],
];
export function explainError(text = '') {
  for (const [re, say] of RULES) {
    const m = text.match(re);
    if (m) return typeof say === 'function' ? say(m) : say;
  }
  return '';
}
