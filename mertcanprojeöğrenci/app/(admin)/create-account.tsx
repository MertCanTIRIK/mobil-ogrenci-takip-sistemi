import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Share,
} from 'react-native';
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  setDoc,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useDrawer } from '../../src/context/DrawerContext';
import { COLLECTIONS, BRANSLAR, SEVIYELER } from '../../src/constants';
import { School, Class, UserRole } from '../../src/types';
import { Card, Header, Input, Button, Loading } from '../../src/components';

const firebaseConfig = {
  apiKey: 'BURAYA_FIREBASE_APIKEY',
  authDomain: 'BURAYA_FIREBASE_PROJE_ID.firebaseapp.com',
  projectId: 'BURAYA_FIREBASE_PROJE_ID',
  storageBucket: 'BURAYA_FIREBASE_PROJE_ID.firebasestorage.app',
  messagingSenderId: 'BURAYA_FIREBASE_MESSAGINGSENDERID',
  appId: 'BURAYA_FIREBASE_APPID',
};

const PASSWORD_SET_BASE_URL = 'https://siteniz.example.com/sifre-belirle.php';
const SEND_EMAIL_URL = 'https://siteniz.example.com/send-email.php';

let secondaryApp: ReturnType<typeof initializeApp> | null = null;
function getSecondaryAuth() {
  if (!secondaryApp) {
    secondaryApp = initializeApp(firebaseConfig, 'accountCreator');
  }
  return getAuth(secondaryApp);
}

function generateTempPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
  let result = '';
  for (let i = 0; i < 24; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generateToken(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

type AccountRole = 'student' | 'parent' | 'manager' | 'teacher' | 'hoca';

const ROLE_OPTIONS: { value: AccountRole; label: string; icon: string }[] = [
  { value: 'student', label: 'Öğrenci', icon: '👨‍🎓' },
  { value: 'parent', label: 'Veli', icon: '👨‍👩‍👧' },
  { value: 'teacher', label: 'Öğretmen', icon: '👩‍🏫' },
  { value: 'hoca', label: 'Hoca', icon: '🕌' },
  { value: 'manager', label: 'Yönetici', icon: '🛡️' },
];

export default function CreateAccountScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();

  const [step, setStep] = useState<'role' | 'form'>('role');
  const [selectedRole, setSelectedRole] = useState<AccountRole | null>(null);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState('');
  const [tc, setTc] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [yas, setYas] = useState('');
  const [brans, setBrans] = useState('');
  const [seviye, setSeviye] = useState('');
  const [parentStudentTc, setParentStudentTc] = useState('');

  const [schools, setSchools] = useState<School[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [selectedAkademikClassId, setSelectedAkademikClassId] = useState('');
  const [selectedDiniClassId, setSelectedDiniClassId] = useState('');

  const [selectedSchoolIds, setSelectedSchoolIds] = useState<string[]>([]);
  const [selectedAkademikClassIds, setSelectedAkademikClassIds] = useState<string[]>([]);

  useEffect(() => {
    fetchSchools();
  }, []);

  const fetchSchools = async () => {
    const snap = await getDocs(query(collection(db, COLLECTIONS.SCHOOLS)));
    setSchools(snap.docs.map((d) => ({ id: d.id, ...d.data() } as School)));
  };

  const fetchClassesForSchool = async (schoolId: string) => {
    setLoadingData(true);
    const snap = await getDocs(
      query(collection(db, COLLECTIONS.CLASSES), where('schoolId', '==', schoolId))
    );
    setClasses(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Class)));
    setLoadingData(false);
  };

  const fetchClassesForSchools = async (schoolIds: string[]) => {
    if (schoolIds.length === 0) {
      setClasses([]);
      return;
    }
    setLoadingData(true);
    const allClasses: Class[] = [];
    for (const sid of schoolIds) {
      const snap = await getDocs(
        query(collection(db, COLLECTIONS.CLASSES), where('schoolId', '==', sid))
      );
      snap.docs.forEach((d) => allClasses.push({ id: d.id, ...d.data() } as Class));
    }
    setClasses(allClasses);
    setLoadingData(false);
  };

  const handleSchoolSelect = (schoolId: string) => {
    setSelectedSchoolId(schoolId);
    setSelectedAkademikClassId('');
    setSelectedDiniClassId('');
    fetchClassesForSchool(schoolId);
  };

  const toggleSchoolMulti = (schoolId: string) => {
    const next = selectedSchoolIds.includes(schoolId)
      ? selectedSchoolIds.filter((id) => id !== schoolId)
      : [...selectedSchoolIds, schoolId];
    setSelectedSchoolIds(next);
    setSelectedAkademikClassIds([]);
    fetchClassesForSchools(next);
  };

  const toggleAkademikClassMulti = (classId: string) => {
    setSelectedAkademikClassIds((prev) =>
      prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId]
    );
  };

  const resetForm = () => {
    setFullName('');
    setTc('');
    setContactEmail('');
    setPhone('');
    setAddress('');
    setYas('');
    setBrans('');
    setSeviye('');
    setParentStudentTc('');
    setSelectedSchoolId('');
    setSelectedAkademikClassId('');
    setSelectedDiniClassId('');
    setSelectedSchoolIds([]);
    setSelectedAkademikClassIds([]);
    setClasses([]);
  };

  const handleRoleSelect = (role: AccountRole) => {
    setSelectedRole(role);
    resetForm();
    setStep('form');
  };

  const validate = (): string | null => {
    if (!fullName.trim()) return 'Ad soyad giriniz';
    if (tc.length !== 11) return 'TC kimlik numarası 11 haneli olmalıdır';
    if (!contactEmail.trim() || !contactEmail.includes('@')) return 'Geçerli bir e-posta adresi giriniz';
    if (!phone.trim()) return 'Telefon numarası giriniz';
    if (!address.trim()) return 'Ev adresi giriniz';

    if (selectedRole === 'student') {
      if (!yas.trim()) return 'Yaş giriniz';
      if (!selectedSchoolId) return 'Kurum seçiniz';
      if (!selectedAkademikClassId) return 'Akademik sınıf seçiniz';
      if (!selectedDiniClassId) return 'Dini ders sınıfı seçiniz';
    }
    if (selectedRole === 'parent') {
      if (parentStudentTc.length !== 11) return 'Öğrenci TC numarası 11 haneli olmalıdır';
    }
    if (selectedRole === 'manager') {
      if (!selectedSchoolId) return 'Kurum seçiniz';
    }
    if (selectedRole === 'teacher') {
      if (!brans) return 'Branş seçiniz';
      if (selectedSchoolIds.length === 0) return 'En az bir kurum seçiniz';
      if (selectedAkademikClassIds.length === 0) return 'En az bir akademik sınıf seçiniz';
    }
    if (selectedRole === 'hoca') {
      if (!seviye) return 'Seviye seçiniz';
      if (!selectedSchoolId) return 'Kurum seçiniz';
      if (!selectedAkademikClassId) return 'Akademik sınıf seçiniz';
      if (!selectedDiniClassId) return 'Dini ders sınıfı seçiniz';
    }
    return null;
  };

  const handleSave = async () => {
    const err = validate();
    if (err) {
      Alert.alert('Eksik Bilgi', err);
      return;
    }

    setSaving(true);
    try {
      const email = `${tc}@ogrenci.local`;
      const tempPassword = generateTempPassword();
      const token = generateToken();

      const secondaryAuth = getSecondaryAuth();
      const cred = await createUserWithEmailAndPassword(secondaryAuth, email, tempPassword);
      const uid = cred.user.uid;
      await signOut(secondaryAuth);

      const classIds: string[] = [];
      let schoolId = '';
      let schoolIds: string[] = [];

      if (selectedRole === 'student') {
        classIds.push(selectedAkademikClassId, selectedDiniClassId);
        schoolId = selectedSchoolId;
      } else if (selectedRole === 'teacher') {
        classIds.push(...selectedAkademikClassIds);
        schoolIds = selectedSchoolIds;
      } else if (selectedRole === 'hoca') {
        classIds.push(selectedAkademikClassId, selectedDiniClassId);
        schoolId = selectedSchoolId;
      } else if (selectedRole === 'manager') {
        schoolId = selectedSchoolId;
      }

      const userData: Record<string, unknown> = {
        role: selectedRole as UserRole,
        fullName: fullName.trim(),
        email,
        contactEmail: contactEmail.trim(),
        tc,
        phone: phone.trim(),
        address: address.trim(),
        profilePhoto: '',
        createdAt: Timestamp.now(),
      };

      if (selectedRole === 'student') {
        userData.yas = parseInt(yas, 10);
        userData.schoolId = schoolId;
        userData.classIds = classIds;
      } else if (selectedRole === 'teacher') {
        userData.brans = brans;
        userData.schoolIds = schoolIds;
        userData.classIds = classIds;
      } else if (selectedRole === 'hoca') {
        userData.seviye = seviye;
        userData.schoolId = schoolId;
        userData.classIds = classIds;
      } else if (selectedRole === 'manager') {
        userData.schoolId = schoolId;
      } else if (selectedRole === 'parent') {
        const studentSnap = await getDocs(
          query(collection(db, COLLECTIONS.USERS), where('tc', '==', parentStudentTc), where('role', '==', 'student'))
        );
        if (studentSnap.empty) {
          Alert.alert('Hata', 'Bu TC ile kayıtlı öğrenci bulunamadı');
          setSaving(false);
          return;
        }
        const studentDoc = studentSnap.docs[0];
        const studentData = studentDoc.data();
        userData.classIds = studentData.classIds || [];
        userData.schoolId = studentData.schoolId || '';
        userData.parentId = studentDoc.id;

        await updateDoc(doc(db, COLLECTIONS.USERS, studentDoc.id), {
          parentId: uid,
        });
      }

      await setDoc(doc(db, COLLECTIONS.USERS, uid), userData);

      await setDoc(doc(db, 'passwordTokens', token), {
        tc,
        tempPassword,
        contactEmail: contactEmail.trim(),
        fullName: fullName.trim(),
        role: selectedRole,
        createdAt: Timestamp.now(),
        used: false,
      });

      const roleLabel = ROLE_OPTIONS.find((r) => r.value === selectedRole)?.label || '';

      let emailSent = false;
      try {
        const emailResponse = await fetch(SEND_EMAIL_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: contactEmail.trim(),
            fullName: fullName.trim(),
            token,
            tc,
          }),
        });
        const emailResult = await emailResponse.json();
        emailSent = emailResult.success === true;
      } catch {}

      if (emailSent) {
        Alert.alert(
          'Hesap Oluşturuldu',
          `${roleLabel} hesabı başarıyla oluşturuldu.\n\nŞifre belirleme bağlantısı ${contactEmail.trim()} adresine gönderildi.`,
          [{ text: 'Tamam', onPress: () => { resetForm(); setStep('role'); } }]
        );
      } else {
        const setupLink = `${PASSWORD_SET_BASE_URL}?token=${token}`;
        Alert.alert(
          'Hesap Oluşturuldu',
          `${roleLabel} hesabı oluşturuldu ancak e-posta gönderilemedi.\n\nBağlantıyı manuel olarak paylaşabilirsiniz.`,
          [
            {
              text: 'Bağlantıyı Paylaş',
              onPress: () => {
                Share.share({
                  message: `Merhaba ${fullName.trim()},\n\nÖğrenci Takip Mobil hesabınız oluşturuldu. Şifrenizi belirlemek için aşağıdaki bağlantıya tıklayınız:\n\n${setupLink}\n\nGiriş bilgileriniz:\nTC: ${tc}`,
                  title: 'Şifre Belirleme Bağlantısı',
                });
                resetForm();
                setStep('role');
              },
            },
            { text: 'Tamam', onPress: () => { resetForm(); setStep('role'); } },
          ]
        );
      }
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Hesap oluşturulamadı';
      if (msg.includes('email-already-in-use')) {
        Alert.alert('Hata', 'Bu TC ile zaten bir hesap mevcut');
      } else {
        Alert.alert('Hata', msg);
      }
    } finally {
      setSaving(false);
    }
  };

  const akademikClasses = classes.filter((c) => c.type === 'akademik');
  const diniClasses = classes.filter((c) => c.type === 'dini');

  const getSchoolName = (id: string) => schools.find((s) => s.id === id)?.name || '';

  if (step === 'role') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header title="Hesap Oluştur" subtitle="Rol seçiniz" onMenu={openDrawer} />
        <View style={styles.content}>
          {ROLE_OPTIONS.map((role) => (
            <TouchableOpacity key={role.value} onPress={() => handleRoleSelect(role.value)}>
              <Card style={styles.roleCard}>
                <Text style={styles.roleIcon}>{role.icon}</Text>
                <Text style={[styles.roleLabel, { color: colors.text }]}>{role.label}</Text>
                <Text style={[styles.roleArrow, { color: colors.textSecondary }]}>›</Text>
              </Card>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  }

  const roleLabel = ROLE_OPTIONS.find((r) => r.value === selectedRole)?.label || '';

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header
          title={`${roleLabel} Hesabı Oluştur`}
          onBack={() => { resetForm(); setStep('role'); }}
        />
        <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
          <Card style={styles.formCard}>
            <Text style={[styles.sectionTitle, { color: colors.secondary }]}>Kişisel Bilgiler</Text>

            <Input label="Ad Soyad" placeholder="Ahmet Yılmaz" value={fullName} onChangeText={setFullName} />
            <Input label="TC Kimlik No" placeholder="12345678901" value={tc} onChangeText={(t) => setTc(t.replace(/[^0-9]/g, ''))} keyboardType="number-pad" maxLength={11} />
            <Input label="E-posta" placeholder="ornek@gmail.com" value={contactEmail} onChangeText={setContactEmail} keyboardType="email-address" autoCapitalize="none" />
            <Input label="Telefon" placeholder="05XX XXX XX XX" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Input label="Ev Adresi" placeholder="Adres giriniz" value={address} onChangeText={setAddress} multiline numberOfLines={2} />

            {selectedRole === 'student' && (
              <Input label="Yaş" placeholder="15" value={yas} onChangeText={setYas} keyboardType="number-pad" maxLength={2} />
            )}

            {selectedRole === 'parent' && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.secondary, marginTop: 16 }]}>Öğrenci Eşleştirme</Text>
                <Input
                  label="Öğrencinin TC Kimlik No"
                  placeholder="Öğrencinin TC numarasını giriniz"
                  value={parentStudentTc}
                  onChangeText={setParentStudentTc}
                  keyboardType="number-pad"
                  maxLength={11}
                />
                <Text style={[styles.hint, { color: colors.textSecondary }]}>
                  Velinin hesabı, öğrencinin sınıflarına otomatik eklenecektir.
                </Text>
              </>
            )}

            {selectedRole === 'teacher' && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.secondary, marginTop: 16 }]}>Branş</Text>
                <View style={styles.chipRow}>
                  {BRANSLAR.map((b) => (
                    <TouchableOpacity
                      key={b.value}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: brans === b.value ? colors.secondary : colors.card,
                          borderColor: brans === b.value ? colors.secondary : colors.border,
                        },
                      ]}
                      onPress={() => setBrans(b.value)}
                    >
                      <Text style={{ color: brans === b.value ? '#FFF' : colors.text, fontSize: 13 }}>
                        {b.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {selectedRole === 'hoca' && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.secondary, marginTop: 16 }]}>Seviye</Text>
                <View style={styles.chipRow}>
                  {SEVIYELER.map((s) => (
                    <TouchableOpacity
                      key={s.value}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: seviye === s.value ? colors.secondary : colors.card,
                          borderColor: seviye === s.value ? colors.secondary : colors.border,
                        },
                      ]}
                      onPress={() => setSeviye(s.value)}
                    >
                      <Text style={{ color: seviye === s.value ? '#FFF' : colors.text, fontSize: 13 }}>
                        {s.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
          </Card>

          {selectedRole !== 'parent' && (
            <Card style={styles.formCard}>
              <Text style={[styles.sectionTitle, { color: colors.secondary }]}>
                {selectedRole === 'teacher' ? 'Kurumlar (Birden Fazla Seçilebilir)' : 'Kurum Seçimi'}
              </Text>

              {schools.length === 0 ? (
                <Text style={[styles.hint, { color: colors.textSecondary }]}>Henüz kurum eklenmemiş.</Text>
              ) : selectedRole === 'teacher' ? (
                <View style={styles.chipRow}>
                  {schools.map((s) => (
                    <TouchableOpacity
                      key={s.id}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: selectedSchoolIds.includes(s.id) ? colors.secondary : colors.card,
                          borderColor: selectedSchoolIds.includes(s.id) ? colors.secondary : colors.border,
                        },
                      ]}
                      onPress={() => toggleSchoolMulti(s.id)}
                    >
                      <Text style={{ color: selectedSchoolIds.includes(s.id) ? '#FFF' : colors.text, fontSize: 13 }}>
                        🏠 {s.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <View style={styles.chipRow}>
                  {schools.map((s) => (
                    <TouchableOpacity
                      key={s.id}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: selectedSchoolId === s.id ? colors.secondary : colors.card,
                          borderColor: selectedSchoolId === s.id ? colors.secondary : colors.border,
                        },
                      ]}
                      onPress={() => handleSchoolSelect(s.id)}
                    >
                      <Text style={{ color: selectedSchoolId === s.id ? '#FFF' : colors.text, fontSize: 13 }}>
                        🏠 {s.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </Card>
          )}

          {(selectedRole === 'student' || selectedRole === 'hoca') && selectedSchoolId !== '' && (
            <Card style={styles.formCard}>
              <Text style={[styles.sectionTitle, { color: colors.secondary }]}>Akademik Sınıf Seçimi</Text>
              {loadingData ? <Loading /> : akademikClasses.length === 0 ? (
                <Text style={[styles.hint, { color: colors.textSecondary }]}>Bu kurumda akademik sınıf yok.</Text>
              ) : (
                <View style={styles.chipRow}>
                  {akademikClasses.map((c) => (
                    <TouchableOpacity
                      key={c.id}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: selectedAkademikClassId === c.id ? colors.secondary : colors.card,
                          borderColor: selectedAkademikClassId === c.id ? colors.secondary : colors.border,
                        },
                      ]}
                      onPress={() => setSelectedAkademikClassId(c.id)}
                    >
                      <Text style={{ color: selectedAkademikClassId === c.id ? '#FFF' : colors.text, fontSize: 13 }}>
                        📚 {c.name} ({c.grade})
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </Card>
          )}

          {selectedRole === 'teacher' && selectedSchoolIds.length > 0 && (
            <Card style={styles.formCard}>
              <Text style={[styles.sectionTitle, { color: colors.secondary }]}>Akademik Sınıflar (Birden Fazla Seçilebilir)</Text>
              {loadingData ? <Loading /> : akademikClasses.length === 0 ? (
                <Text style={[styles.hint, { color: colors.textSecondary }]}>Seçilen kurumlarda akademik sınıf yok.</Text>
              ) : (
                <View style={styles.chipRow}>
                  {akademikClasses.map((c) => (
                    <TouchableOpacity
                      key={c.id}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: selectedAkademikClassIds.includes(c.id) ? colors.secondary : colors.card,
                          borderColor: selectedAkademikClassIds.includes(c.id) ? colors.secondary : colors.border,
                        },
                      ]}
                      onPress={() => toggleAkademikClassMulti(c.id)}
                    >
                      <Text style={{ color: selectedAkademikClassIds.includes(c.id) ? '#FFF' : colors.text, fontSize: 13 }}>
                        📚 {c.name} ({c.grade}) - {getSchoolName(c.schoolId)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </Card>
          )}

          {(selectedRole === 'student' || selectedRole === 'hoca') && selectedSchoolId !== '' && (
            <Card style={styles.formCard}>
              <Text style={[styles.sectionTitle, { color: colors.secondary }]}>Dini Ders Sınıfı Seçimi</Text>
              {loadingData ? <Loading /> : diniClasses.length === 0 ? (
                <Text style={[styles.hint, { color: colors.textSecondary }]}>Bu kurumda dini ders sınıfı yok.</Text>
              ) : (
                <View style={styles.chipRow}>
                  {diniClasses.map((c) => (
                    <TouchableOpacity
                      key={c.id}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: selectedDiniClassId === c.id ? colors.secondary : colors.card,
                          borderColor: selectedDiniClassId === c.id ? colors.secondary : colors.border,
                        },
                      ]}
                      onPress={() => setSelectedDiniClassId(c.id)}
                    >
                      <Text style={{ color: selectedDiniClassId === c.id ? '#FFF' : colors.text, fontSize: 13 }}>
                        🕌 {c.name} ({c.grade})
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </Card>
          )}

          <Button
            title={saving ? 'Oluşturuluyor...' : 'Hesap Oluştur'}
            onPress={handleSave}
            loading={saving}
            variant="secondary"
            style={styles.saveBtn}
          />

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  roleCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 16, marginBottom: 8 },
  roleIcon: { fontSize: 28, marginRight: 16 },
  roleLabel: { flex: 1, fontSize: 17, fontWeight: '600' },
  roleArrow: { fontSize: 24 },
  formCard: { padding: 16, marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  hint: { fontSize: 13, fontStyle: 'italic' },
  saveBtn: { marginTop: 16 },
});
