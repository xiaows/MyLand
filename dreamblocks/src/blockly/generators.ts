import { javascriptGenerator, Order } from 'blockly/javascript';

export function registerGenerators() {
  javascriptGenerator.forBlock['move_forward'] = function () {
    return 'await moveForward();\n';
  };

  javascriptGenerator.forBlock['turn_left'] = function () {
    return 'await turnLeft();\n';
  };

  javascriptGenerator.forBlock['turn_right'] = function () {
    return 'await turnRight();\n';
  };

  javascriptGenerator.forBlock['repeat_times'] = function (block, generator) {
    const times = block.getFieldValue('TIMES');
    const branch = generator.statementToCode(block, 'DO');
    return `for (let __i = 0; __i < ${times}; __i++) {\n${branch}}\n`;
  };
}
