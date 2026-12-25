import React from 'react';
import { Image } from 'react-native';

// Arayüz simgeleri. tools/simgeler.py ile üretildi (gemilerle aynı çizim motoru).
export const ICONS = {
  altin: require('../../assets/ui/altin.webp'),
  altincapa: require('../../assets/ui/altincapa.webp'),
  amblem: require('../../assets/ui/amblem.webp'),
  ayar: require('../../assets/ui/ayar.webp'),
  bayrak: require('../../assets/ui/bayrak.webp'),
  cark: require('../../assets/ui/cark.webp'),
  denizalti: require('../../assets/ui/denizalti.webp'),
  disli: require('../../assets/ui/disli.webp'),
  elmas: require('../../assets/ui/elmas.webp'),
  gorev: require('../../assets/ui/gorev.webp'),
  gunluk: require('../../assets/ui/gunluk.webp'),
  hesap: require('../../assets/ui/hesap.webp'),
  inci: require('../../assets/ui/inci.webp'),
  kasa: require('../../assets/ui/kasa.webp'),
  kese: require('../../assets/ui/kese.webp'),
  kupa: require('../../assets/ui/kupa.webp'),
  madalya: require('../../assets/ui/madalya.webp'),
  pusula: require('../../assets/ui/pusula.webp'),
  roket: require('../../assets/ui/roket.webp'),
  sandik: require('../../assets/ui/sandik.webp'),
  simsek: require('../../assets/ui/simsek.webp'),
  yildiz: require('../../assets/ui/yildiz.webp'),
  zincir: require('../../assets/ui/zincir.webp'),
};

// Metin içinde de kullanılabilir: <Text><Ico n="elmas" s={14} /> 5</Text>
export default function Ico({ n, s = 20, style }) {
  return <Image source={ICONS[n]} resizeMode="contain" style={[{ width: s, height: s, verticalAlign: 'middle' }, style]} />;
}
