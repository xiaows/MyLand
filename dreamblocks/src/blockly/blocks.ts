import * as Blockly from 'blockly';

export function registerBlocks() {
  Blockly.Blocks['move_forward'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput().appendField('前进一格');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(210);
      this.setTooltip('角色向前移动一格');
    },
  };

  Blockly.Blocks['turn_left'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput().appendField('左转');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(210);
      this.setTooltip('角色左转90度');
    },
  };

  Blockly.Blocks['turn_right'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput().appendField('右转');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(210);
      this.setTooltip('角色右转90度');
    },
  };

  Blockly.Blocks['repeat_times'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('重复')
        .appendField(new Blockly.FieldNumber(3, 1, 20, 1), 'TIMES')
        .appendField('次');
      this.appendStatementInput('DO').appendField('执行');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(120);
      this.setTooltip('重复执行内部积木指定次数');
    },
  };
}
