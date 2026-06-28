import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import CalculatorButton, { ButtonType } from '../components/CalculatorButton';
import {
  evaluateExpression,
  calculatePercentage,
  toggleSign,
  formatDisplayValue,
  canAddCharacter,
} from '../utils/calculatorUtils';

export default function CalculatorScreen() {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [shouldResetDisplay, setShouldResetDisplay] = useState(false);

  const handleNumberPress = (num: string) => {
    if (shouldResetDisplay) {
      setDisplay(num);
      setShouldResetDisplay(false);
    } else {
      if (display === '0' && num !== '.') {
        setDisplay(num);
      } else if (canAddCharacter(display, num)) {
        setDisplay(display + num);
      }
    }
  };

  const handleOperatorPress = (operator: string) => {
    setShouldResetDisplay(true);
    setExpression(display + ' ' + operator + ' ');
    setResult(null);
  };

  const handleEqualsPress = () => {
    const fullExpression = expression + display;
    const calculatedResult = evaluateExpression(fullExpression);
    setResult(calculatedResult);
    setDisplay(calculatedResult === 'Error' ? 'Error' : formatDisplayValue(calculatedResult));
    setExpression('');
    setShouldResetDisplay(true);
  };

  const handleClearPress = () => {
    setDisplay('0');
    setExpression('');
    setResult(null);
    setShouldResetDisplay(false);
  };

  const handleDeletePress = () => {
    if (display.length === 1 || display === 'Error') {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const handlePercentagePress = () => {
    const percentageResult = calculatePercentage(display);
    setDisplay(formatDisplayValue(percentageResult));
  };

  const handleToggleSignPress = () => {
    const toggledValue = toggleSign(display);
    setDisplay(formatDisplayValue(toggledValue));
  };

  const handleDecimalPress = () => {
    if (shouldResetDisplay) {
      setDisplay('0.');
      setShouldResetDisplay(false);
    } else if (canAddCharacter(display, '.')) {
      setDisplay(display + '.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.displayContainer}>
        <Text style={styles.expressionText} numberOfLines={1}>
          {expression}
        </Text>
        <Text style={styles.displayText} numberOfLines={1} adjustsFontSizeToFit>
          {display}
        </Text>
        {result && result !== display && result !== 'Error' && (
          <Text style={styles.resultText} numberOfLines={1}>
            = {result}
          </Text>
        )}
      </View>

      <View style={styles.buttonContainer}>
        {/* Row 1 */}
        <View style={styles.row}>
          <CalculatorButton label="AC" onPress={handleClearPress} type="clear" />
          <CalculatorButton label="⌫" onPress={handleDeletePress} type="function" />
          <CalculatorButton label="%" onPress={handlePercentagePress} type="function" />
          <CalculatorButton label="÷" onPress={() => handleOperatorPress('÷')} type="operator" />
        </View>

        {/* Row 2 */}
        <View style={styles.row}>
          <CalculatorButton label="7" onPress={() => handleNumberPress('7')} type="number" />
          <CalculatorButton label="8" onPress={() => handleNumberPress('8')} type="number" />
          <CalculatorButton label="9" onPress={() => handleNumberPress('9')} type="number" />
          <CalculatorButton label="×" onPress={() => handleOperatorPress('×')} type="operator" />
        </View>

        {/* Row 3 */}
        <View style={styles.row}>
          <CalculatorButton label="4" onPress={() => handleNumberPress('4')} type="number" />
          <CalculatorButton label="5" onPress={() => handleNumberPress('5')} type="number" />
          <CalculatorButton label="6" onPress={() => handleNumberPress('6')} type="number" />
          <CalculatorButton label="-" onPress={() => handleOperatorPress('-')} type="operator" />
        </View>

        {/* Row 4 */}
        <View style={styles.row}>
          <CalculatorButton label="1" onPress={() => handleNumberPress('1')} type="number" />
          <CalculatorButton label="2" onPress={() => handleNumberPress('2')} type="number" />
          <CalculatorButton label="3" onPress={() => handleNumberPress('3')} type="number" />
          <CalculatorButton label="+" onPress={() => handleOperatorPress('+')} type="operator" />
        </View>

        {/* Row 5 */}
        <View style={styles.row}>
          <CalculatorButton label="±" onPress={handleToggleSignPress} type="function" />
          <CalculatorButton label="0" onPress={() => handleNumberPress('0')} type="number" />
          <CalculatorButton label="." onPress={handleDecimalPress} type="number" />
          <CalculatorButton label="=" onPress={handleEqualsPress} type="equals" />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  displayContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 20,
    paddingBottom: 40,
  },
  expressionText: {
    fontSize: 24,
    color: '#888888',
    marginBottom: 10,
    fontWeight: '400',
  },
  displayText: {
    fontSize: 80,
    color: '#ffffff',
    fontWeight: '300',
    marginBottom: 5,
  },
  resultText: {
    fontSize: 32,
    color: '#888888',
    fontWeight: '400',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
