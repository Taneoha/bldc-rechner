// Erklärung: https://bldcmotor.de/bldc-arduino-esp32/
#include <VescUart.h>

VescUart vesc;

void setup() {
  Serial1.begin(115200);       // UART zum VESC (Pins je nach Board)
  vesc.setSerialPort(&Serial1);
}

void loop() {
  vesc.setCurrent(5.0);        // 5 A Motorstrom = Drehmomentvorgabe
  delay(50);                   // regelmäßig senden, sonst greift der Timeout
}
