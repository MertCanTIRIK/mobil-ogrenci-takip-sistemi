import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { User, NewStudentEvaluation } from '../../src/types';
import { Card, Header, EmptyState, Loading, Badge } from '../../src/components';
import { formatDate, getEvaluationColor } from '../../src/utils/helpers';
import { useDrawer } from '../../src/context/DrawerContext';

interface EvalWithNames extends NewStudentEvaluation {
  evaluatorName?: string;
}

export default function ParentEvaluationsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const [evals, setEvals] = useState<EvalWithNames[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!user) return;
      try {
        const studentsSnap = await getDocs(
          query(collection(db, COLLECTIONS.USERS), where('role', '==', 'student'), where('parentId', '==', user.id))
        );
        if (studentsSnap.empty) { setLoading(false); return; }

        const studentIds = studentsSnap.docs.map((d) => d.id);

        const allEvals: EvalWithNames[] = [];
        const userCache: Record<string, string> = {};
        const getName = async (uid: string) => {
          if (userCache[uid]) return userCache[uid];
          const uDoc = await getDoc(doc(db, COLLECTIONS.USERS, uid));
          const name = uDoc.exists() ? (uDoc.data() as User).fullName : uid;
          userCache[uid] = name;
          return name;
        };

        for (const sid of studentIds) {
          const seSnap = await getDocs(
            query(collection(db, 'studentEvaluations2'), where('studentId', '==', sid))
          );
          for (const d of seSnap.docs) {
            const data = { id: d.id, ...d.data() } as NewStudentEvaluation;
            allEvals.push({
              ...data,
              evaluatorName: await getName(data.evaluatorId),
            });
          }
        }

        allEvals.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
        setEvals(allEvals);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [user]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Degerlendirmeler" subtitle={`${evals.length} degerlendirme`} onMenu={openDrawer} />
      <View style={styles.content}>
        {loading ? (
          <Loading />
        ) : evals.length === 0 ? (
          <EmptyState icon="⭐" title="Degerlendirme Yok" description="Henuz degerlendirme yapilmamis." />
        ) : (
          <FlatList
            data={evals}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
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
                    <View style={styles.badgeRow}>
                      <Badge
                        label={item.classType === 'akademik' ? 'Akademik' : 'Dini'}
                        variant={item.classType === 'akademik' ? 'info' : 'warning'}
                      />
                      <Badge
                        label={item.score >= 85 ? 'Mukemmel' : item.score >= 70 ? 'Iyi' : item.score >= 50 ? 'Orta' : 'Zayif'}
                        variant={item.score >= 70 ? 'success' : item.score >= 50 ? 'warning' : 'error'}
                      />
                    </View>
                    <Text style={[styles.evalDate, { color: colors.textSecondary }]}>
                      {item.evaluatorName} - {formatDate(item.createdAt)}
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
  badgeRow: { flexDirection: 'row', gap: 6 },
  evalDate: { fontSize: 11 },
  evalComment: { fontSize: 14, lineHeight: 20 },
});
