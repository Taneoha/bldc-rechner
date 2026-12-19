// Erklärung: https://bldcmotor.de/bldc-arduino-esp32/
#include <SimpleFOC.h>

BLDCMotor motor = BLDCMotor(7);                     // Polpaarzahl
BLDCDriver3PWM driver = BLDCDriver3PWM(9, 5, 6, 8); // PWM A, B, C, Enable

void setup() {
  driver.voltage_power_supply = 12;  // Versorgung des Treibers in Volt
  driver.init();
  motor.linkDriver(&driver);
  motor.voltage_limit = 3;           // klein halten: offene Steuerung heizt
  motor.controller = MotionControlType::velocity_openloop;
  motor.init();
}

void loop() {
  motor.move(6.28);  // Zielgeschwindigkeit in rad/s (6,28 = 1 U/s)
}
