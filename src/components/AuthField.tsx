import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useTema } from '../theme/tema';

type Props = TextInputProps & { label: string; rahasia?: boolean };

export default function AuthField({ label, rahasia, ...rest }: Props) {
  const { warna } = useTema();
  const [tampil, setTampil] = useState(false);

  return (
    <View style={s.bungkus}>
      <Text style={[s.label, { color: warna.teks }]}>{label}</Text>
      <View style={[s.kotak, { borderColor: warna.garis, backgroundColor: warna.kartu }]}>
        <TextInput
          {...rest}
          secureTextEntry={rahasia && !tampil}
          placeholderTextColor={warna.teksRedup}
          style={[s.input, { color: warna.teks }]}
        />
        {rahasia && (
          <Pressable onPress={() => setTampil((v) => !v)} hitSlop={8}>
            <Text style={{ color: warna.aksen, fontWeight: '600' }}>{tampil ? 'Sembunyi' : 'Lihat'}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  bungkus: { marginBottom: 14 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  kotak: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 16 },
});