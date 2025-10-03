import { StatusBar } from 'expo-status-bar';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Accelerometer, AccelerometerMeasurement } from 'expo-sensors';
import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { LocationObject } from 'expo-location'; 

interface AccelerometerData {
  x: number;
  y: number;
  z: number;
}

type LocationState = LocationObject | null;

export default function App() {
  const [data, setData] = useState<AccelerometerData>({ x: 0, y: 0, z: 0 });
  const [location, setLocation] = useState<LocationState>(null);
  const [error, setError] = useState('');

  const verQueda = async (accelerometerData: AccelerometerData) => {
    const { x, y, z } = accelerometerData;
    const limit = 1.5;

    if (Math.abs(x) > limit || Math.abs(y) > limit || Math.abs(z) > limit) {
      try {
        let currentLocation = await Location.getCurrentPositionAsync({});
        setLocation(currentLocation);
        alertFall(currentLocation);
      } catch (e) {
        setError('Erro ao obter localização!');
        console.error("Erro ao obter localização:", e);
      }
    }
  }

  const alertFall = (fallLocation: LocationObject) => {
    const latitude = fallLocation.coords.latitude.toFixed(6);
    const longitude = fallLocation.coords.longitude.toFixed(6);

    Alert.alert(
      "Queda detectada",
      `Localização: ${latitude}, ${longitude}`,
      [{ text: "OK" }]
    )
  }

  useEffect(() => {
    Accelerometer.setUpdateInterval(100);

    const sub = Accelerometer.addListener(accelerometerData => {
      setData(accelerometerData);
      verQueda(accelerometerData); 
    });

    return () => sub.remove();
  }, []) 

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permissão negada'); 
        return
      }
      setError('Permissão concedida'); 
    })();
  }, [])

  return (
    <View style={styles.container}>
      <Text>Sensor de Quedas!</Text>
      <Text>X: {data.x.toFixed(2)}, Y: {data.y.toFixed(2)}, Z: {data.z.toFixed(2)}</Text>
      <Text>
      {
        error ? error : 'Aguardando dados...'
      }
      </Text>
      {location && (
        <Text style={{ marginTop: 10 }}>
          Última Queda em: Lat {location.coords.latitude.toFixed(6)}, Lon {location.coords.longitude.toFixed(6)}
        </Text>
      )}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});