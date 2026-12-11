import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { User } from '../../src/types';
import { NewStudentEvaluation, NewClassEvaluation } from '../../src/types';
import { Card, Header, EmptyState, Loading, Badge } from '../../src/components';
import { getEvaluationColor, formatDate } from '../../src/utils/helpers';
import { useDrawer } from '../../src/context/DrawerContext';

type EvalMode = 'student' | 'class';

interface EvalWithNames extends NewStudentEvaluation {
  studentName?: string;
  evaluatorName?: string;
}

interface ClassEvalWithNames extends NewClassEvaluation {
  className?: string;
  evaluatorName?: string;
}

export default function ManagerEvaluationsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const [mode, setMode] = useState<EvalMode>('student');
  const [studentEvalsList, setStudentEvalsList] = useState<EvalWithNames[]>([]);
  const [classEvalsList, setClassEvalsList] = useState<ClassEvalWithNames[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, [user]);

  const fetchAll = async () => {
    if (!user?.schoolId) { setLoading(false); return; }
    setLoading(true);
    try {
      const [seSnap, ceSnap] = await Promise.all([
        getDocs(query(collection(db, 'studentEvaluations2'), where('schoolId', '==', user.schoolId))),
        getDocs(query(collection(db, 'classEvaluations2'), where('schoolId', '==', user.schoolId))),
      ]);

      const userCache: Record<string, string> = {};
      const getName = async (uid: string) => {
        if (userCache[uid]) return userCache[uid];
        const uDoc = await getDoc(doc(db, COLLECTIONS.USERS, uid));
        const name = uDoc.exists() ? (uDoc.data() as User).fullName : uid;
        userCache[uid] = name;
        return name;
      };

      const sEvals: EvalWithNames[] = [];
      for (const d of seSnap.docs) {
        const data = { id: d.id, ...d.data() } as NewStudentEvaluation;
        sEvals.push({
          ...data,
          studentName: await getName(data.studentId),
          evaluatorName: await getName(data.evaluatorId),
        });
      }
      sEvals.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      setStudentEvalsList(sEvals);

      const cEvals: ClassEvalWithNames[] = [];
      for (const d of ceSnap.docs) {
        const data = { id: d.id, ...d.data() } as NewClassEvaluation;
        const classDoc = await getDoc(doc(db, COLLECTIONS.CLASSES, data.classId));
        cEvals.push({
          ...data,
          className: classDoc.exists() ? (classDoc.data() as any).name : data.classId,
          evaluatorName: await getName(data.evaluatorId),
        });
      }
      cEvals.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      setClassEvalsList(cEvals);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const currentData = mode === 'student' ? studentEvalsList : classEvalsList;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Degerlendirmeler" subtitle={`${currentData.length} kayit`} onMenu={openDrawer} />

      <View style={styles.content}>
        <View style={styles.modeRow}>
          <Card
            onPress={() => setMode('student')}
            style={[styles.modeChip, mode === 'student' && { borderColor: colors.secondary, borderWidth: 2 }]}
          >
            <Text style={{ color: colors.text, fontSize: 14 }}>Öğrenci ({studentEvalsList.length})</Text>
          </Card>
          <Card
            onPress={() => setMode('class')}
            style={[styles.modeChip, mode === 'class' && { borderColor: colors.secondary, borderWidth: 2 }]}
          >
            <Text style={{ color: colors.text, fontSize: 14 }}>Sinif ({classEvalsList.length})</Text>
          </Card>
        </View>

        {loading ? (
          <Loading />
        ) : currentData.length === 0 ? (
          <EmptyState icon="⭐" title="Degerlendirme Yok" description="Bu kurum icin degerlendirme yapilmamis." />
        ) : (
          <FlatList
            data={currentData as any[]}
            keyExtractor={(item: any) => item.id}
            renderItem={({ item }: { item: any }) => (
              <Card>
                <View style={styles.evalHeader}>
                  <View
                    style={[
                      styles.scoreCircle,
                      { backgroundColor: getEvaluationColor(item.score) + '20', borderColor: getEvaluationColor(item.score) },
                    ]}
                  >
                    <Text style={[styles.scoreText, { color: getEvaluationColor(item.score) }]}>{item.score}</Text>
                  </View>
                  <View style={styles.evalInfo}>
                    <Text style={[styles.targetName, { color: colors.text }]}>
                      {mode === 'student'
                        ? (item as EvalWithNames).studentName
                        : (item as ClassEvalWithNames).className}
                    </Text>
                    <View style={styles.badgeRow}>
                      <Badge
                        label={item.classType === 'akademik' ? 'Akademik' : 'Dini'}
                        variant={item.classType === 'akademik' ? 'info' : 'warning'}
                      />
                      <Badge
                        label={item.evaluatorRole === 'teacher' ? 'Ogretmen' : 'Hoca'}
                        variant="success"
                      />
                    </View>
                    <Text style={[styles.evalDate, { color: colors.textSecondary }]}>
                      {(item as any).evaluatorName} - {formatDate(item.createdAt)}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.evalComment, { color: colors.text }]}>{item.comment}</Text>
              </Card>
            )}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  modeRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  modeChip: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  evalHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  scoreCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  scoreText: { fontSize: 16, fontWeight: '700' },
  evalInfo: { flex: 1, gap: 4 },
  targetName: { fontSize: 15, fontWeight: '600' },
  badgeRow: { flexDirection: 'row', gap: 6 },
  evalDate: { fontSize: 11 },
  evalComment: { fontSize: 14, lineHeight: 20 },
});
