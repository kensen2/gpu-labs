// pages/devnet.tsx
import React from 'react';
import DevnetDashboard from '../src/components/DevnetDashboard'; // Eğer kırmızı çıkarsa bu yolu değiştir:
// Alternatifler (dene sırayla):
// import DevnetDashboard from '../../components/DevnetDashboard';
// import DevnetDashboard from '../src/components/DevnetDashboard';

export default function DevnetPage() {
  return <DevnetDashboard />;
}