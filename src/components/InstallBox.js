import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { installSteps, useInstall } from '../utils/install';

// "Uygulama olarak kur" düğmesi: tarayıcı izin veriyorsa kurma penceresini açar, vermiyorsa adımları gösterir
export default function InstallBox() {
  const { isInstalled, ask } = useInstall();
  const [isOpen, setIsOpen] = useState(false);
  if (isInstalled) return <Text style={{ color: '#9fb6d6', fontSize: 13 }}>Ship Merge bu cihaza kurulu.</Text>;
  return (
    <View style={{ alignSelf: 'stretch' }}>
      <Text style={{ color: '#9fb6d6', fontSize: 13, lineHeight: 18, marginBottom: 10 }}>Simgesi ana ekranına ya da masaüstüne gelir, tıklayınca oyun doğrudan açılır.</Text>
      {isOpen && !ask ? installSteps().map((s, i) => (
        <View key={s} style={{ flexDirection: 'row', marginBottom: 8 }}>
          <Text style={{ color: '#FFC832', fontWeight: '900', fontSize: 14, width: 20 }}>{i + 1}</Text>
          <Text style={{ color: '#e6eefb', fontSize: 14, lineHeight: 19, flex: 1 }}>{s}</Text>
        </View>
      )) : (
        <TouchableOpacity onPress={ask || (() => setIsOpen(true))} style={{ backgroundColor: '#1E88D6', borderRadius: 10, paddingVertical: 11, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 14, fontWeight: '900' }}>{ask ? 'Kur' : 'Nasıl kurulur?'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
