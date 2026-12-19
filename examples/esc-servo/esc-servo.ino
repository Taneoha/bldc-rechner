// Erklärung: https://bldcmotor.de/bldc-arduino-esp32/
#include <Servo.h>

Servo esc;
const int ESC_PIN = 9;   // Signalleitung des ESC
const int POTI   = A0;   // Potentiometer als Gasgeber

void setup() {
  esc.attach(ESC_PIN, 1000, 2000);  // Pulsbreite 1000 bis 2000 µs
  esc.writeMicroseconds(1000);      // Gas auf null: ESC wird scharf
  delay(3000);                      // warten, bis die Startmelodie vorbei ist
}

void loop() {
  int wert = analogRead(POTI);                // 0 … 1023
  int puls = map(wert, 0, 1023, 1000, 2000);  // in Mikrosekunden
  esc.writeMicroseconds(puls);
  delay(20);
}
