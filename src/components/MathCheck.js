import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ico from './Ico';
import { play } from '../utils/sound';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const newQuestion = () => ({ a: rnd(2, 12), b: rnd(2, 12) });

// Oyuncu uzun süre dokunmayınca çıkan basit işlem sorusu. Doğru cevap verilene kadar oyun duraklar, kapatma düğmesi bilerek yok.
export default function MathCheck({ visible, onCorrect }) {
  const [q, setQ] = useState(newQuestion);
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    if (visible) { setQ(newQuestion()); setValue(''); setWrong(false); }
  }, [visible]);

  const submit = () => {
    if (value === '') return;
    if (Number(value) === q.a + q.b) { play('win'); onCorrect(); }
    else { play('error'); setWrong(true); setValue(''); }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' }}>
        <LinearGradient colors={['#0A192F', '#0F2547']} style={{ width: '85%', maxWidth: 360, borderRadius: 25, padding: 24, borderWidth: 2, borderColor: '#00E5FF', alignItems: 'center' }}>
          <Ico n="hesap" s={54} style={{ marginBottom: 8 }} />
          <Text style={{ color: '#00E5FF', fontSize: 20, fontWeight: '900' }}>KAPTAN, ORADA MISIN?</Text>
          <Text style={{ color: '#9fb6d6', fontSize: 13, textAlign: 'center', marginTop: 6 }}>Filo demirledi. Doğru cevabı yazınca devam eder.</Text>
          <Text style={{ color: '#fff', fontSize: 40, fontWeight: '900', marginVertical: 18 }}>{q.a} + {q.b} = ?</Text>
          <TextInput
            value={value}
            onChangeText={(t) => { setValue(t.replace(/\D/g, '').slice(0, 3)); setWrong(false); }}
            onSubmitEditing={submit}
            blurOnSubmit={false}
            autoFocus
            inputMode="numeric"
            maxLength={3}
            aria-label="Cevap"
            style={{ width: 130, textAlign: 'center', fontSize: 28, fontWeight: '900', color: '#fff', backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 14, borderWidth: 2, borderColor: wrong ? '#ff4d4d' : '#00E5FF', paddingVertical: 8 }}
          />
          <Text style={{ color: '#ff6b6b', fontSize: 13, fontWeight: 'bold', height: 18, marginTop: 8 }}>{wrong ? 'Yanlış, tekrar dene.' : ''}</Text>
          <TouchableOpacity onPress={submit} style={{ alignSelf: 'stretch', marginTop: 8, paddingVertical: 13, borderRadius: 14, alignItems: 'center', backgroundColor: '#00D150' }}>
            <Text style={{ color: '#fff', fontWeight: '900', fontSize: 16 }}>DEVAM ET</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </Modal>
  );
}
