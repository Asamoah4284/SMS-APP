import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

function fmt(n, digits = 0) {
  if (n == null || Number.isNaN(n)) return '—';
  return Number.isInteger(n) ? String(n) : n.toFixed(digits || 1);
}

function remarkFor(result) {
  if (result?.remarks) return result.remarks;
  const g = result?.grade;
  if (!g) return '';
  if (g === 'A1') return 'Excellent';
  if (g === 'B2' || g === 'B3') return 'Very Good';
  if (['C4', 'C5', 'C6'].includes(g)) return 'Credit';
  if (['D7', 'E8'].includes(g)) return 'Pass';
  return 'Fail';
}

function ScoreTile({ label, value, outOf, accent }) {
  return (
    <View style={[styles.tile, { borderColor: `${accent}33` }]}>
      <Text style={styles.tileLabel}>{label}</Text>
      <Text style={[styles.tileValue, { color: accent }]}>
        {fmt(value)}
        <Text style={styles.tileOutOf}>{outOf != null ? ` / ${outOf}` : ''}</Text>
      </Text>
    </View>
  );
}

/**
 * Bottom sheet with everything about one subject result:
 * class score, exam score, total, grade, position and each assessment's marks.
 */
export default function SubjectBreakdownSheet({ result, onClose }) {
  const insets = useSafeAreaInsets();
  const visible = Boolean(result);
  const breakdown = result?.breakdown ?? [];
  const classItems = breakdown.filter((b) => b.type !== 'Exam');
  const examItems = breakdown.filter((b) => b.type === 'Exam');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.grabber} />
        {result ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.headerRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.subject}>{result.subject}</Text>
                <Text style={styles.term}>{result.term}</Text>
              </View>
              <Pressable onPress={onClose} hitSlop={12} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color={colors.brandNavy} />
              </Pressable>
            </View>

            <View style={styles.totalCard}>
              <View>
                <Text style={styles.totalLabel}>TOTAL SCORE</Text>
                <Text style={styles.totalValue}>
                  {fmt(result.totalScore)}
                  <Text style={styles.totalOutOf}> / 100</Text>
                </Text>
                <Text style={styles.remark}>{remarkFor(result)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <View style={styles.gradePill}>
                  <Text style={styles.gradeText}>{result.grade ?? '—'}</Text>
                </View>
                {result.position ? (
                  <Text style={styles.position}>Position {result.position} in class</Text>
                ) : null}
              </View>
            </View>

            <View style={styles.tilesRow}>
              <ScoreTile label="Class Score" value={result.classScore} outOf={50} accent={colors.brandGoldDark} />
              <ScoreTile label="Exam Score" value={result.examScore} outOf={50} accent={colors.brandNavy} />
            </View>

            {breakdown.length > 0 ? (
              <>
                {[
                  { title: 'Class Score work', icon: 'clipboard-text-outline', items: classItems },
                  { title: 'Examination', icon: 'file-document-edit-outline', items: examItems },
                ]
                  .filter((g) => g.items.length > 0)
                  .map((g) => (
                    <View key={g.title} style={styles.group}>
                      <View style={styles.groupHead}>
                        <MaterialCommunityIcons name={g.icon} size={16} color={colors.brandNavy} />
                        <Text style={styles.groupTitle}>{g.title}</Text>
                      </View>
                      {g.items.map((it, i) => {
                        const pct = it.score != null && it.totalMark ? (it.score / it.totalMark) * 100 : null;
                        return (
                          <View key={`${it.name}-${i}`} style={styles.item}>
                            <View style={styles.itemTop}>
                              <Text style={styles.itemName} numberOfLines={2}>{it.name}</Text>
                              <Text style={styles.itemScore}>
                                {it.absent ? 'ABS' : it.score == null ? '—' : `${fmt(it.score)} / ${fmt(it.totalMark)}`}
                              </Text>
                            </View>
                            <View style={styles.track}>
                              <View
                                style={[
                                  styles.fill,
                                  {
                                    width: `${Math.max(0, Math.min(100, pct ?? 0))}%`,
                                    backgroundColor: g.title === 'Examination' ? colors.brandNavy : colors.brandGold,
                                  },
                                ]}
                              />
                            </View>
                            {it.weight != null ? (
                              <Text style={styles.itemMeta}>
                                Counts {fmt(it.weight)}% of the subject
                                {it.contribution != null ? ` · added ${fmt(it.contribution, 1)} marks` : ''}
                              </Text>
                            ) : null}
                          </View>
                        );
                      })}
                    </View>
                  ))}
              </>
            ) : (
              <Text style={styles.noBreakdown}>
                A detailed breakdown is not available for this subject.
              </Text>
            )}
          </ScrollView>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.45)' },
  sheet: {
    maxHeight: '85%',
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 8,
  },
  grabber: {
    alignSelf: 'center',
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 14 },
  subject: { fontSize: 20, fontWeight: '900', color: colors.brandNavy },
  term: { fontSize: 12, fontWeight: '600', color: colors.textSoft, marginTop: 2 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.brandNavyMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.brandNavy,
    borderRadius: radius.md,
    padding: 16,
    marginBottom: 12,
  },
  totalLabel: { fontSize: 10, fontWeight: '900', color: 'rgba(255,255,255,0.75)', letterSpacing: 0.8 },
  totalValue: { fontSize: 34, fontWeight: '900', color: colors.white, letterSpacing: -1 },
  totalOutOf: { fontSize: 15, fontWeight: '700', color: colors.brandGold },
  remark: { fontSize: 12, fontWeight: '800', color: colors.brandGold, marginTop: 2, textTransform: 'uppercase' },
  gradePill: { backgroundColor: colors.brandGold, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6 },
  gradeText: { fontSize: 18, fontWeight: '900', color: colors.brandNavy },
  position: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  tilesRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  tile: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 12,
    backgroundColor: colors.white,
  },
  tileLabel: { fontSize: 11, fontWeight: '700', color: colors.textMuted },
  tileValue: { fontSize: 24, fontWeight: '900', marginTop: 4 },
  tileOutOf: { fontSize: 13, fontWeight: '700', color: colors.textSoft },
  group: { marginBottom: 14 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  groupTitle: { fontSize: 13, fontWeight: '800', color: colors.brandNavy },
  item: {
    backgroundColor: colors.cardBlue,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    gap: 6,
  },
  itemTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  itemName: { flex: 1, fontSize: 13, fontWeight: '700', color: colors.text },
  itemScore: { fontSize: 13, fontWeight: '900', color: colors.brandNavy, fontVariant: ['tabular-nums'] },
  track: { height: 5, borderRadius: 3, backgroundColor: 'rgba(27, 68, 128, 0.1)', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  itemMeta: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  noBreakdown: { fontSize: 13, color: colors.textMuted, textAlign: 'center', marginVertical: 16 },
});
