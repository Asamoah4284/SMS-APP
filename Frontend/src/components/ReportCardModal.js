import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { API_BASE, apiFetch } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

const SCHOOL = {
  name: 'DEACONS ACADEMY FOUNDATION SCHOOL OF EXCELLENCE',
  levels: 'Crèche/Nursery, Kindergarten (KG), Lower Primary, Upper Primary, JHS',
  contact: 'Tel: 0201161031 | 050 877 0326 | info@deaconsacademygh.com',
  address: 'GE-347-1750, DOME PILLAR 2',
};

function cell(v) {
  if (v == null || Number.isNaN(v)) return '—';
  return Number.isInteger(v) ? String(v) : v.toFixed(0);
}

function remarkText(row) {
  if (row.remarks?.trim()) return row.remarks.trim().toUpperCase();
  const g = row.grade;
  if (!g) return '';
  if (g === 'A1') return 'EXCELLENT';
  if (g === 'B2' || g === 'B3') return 'VERY GOOD';
  if (['C4', 'C5', 'C6'].includes(g)) return 'CREDIT';
  if (['D7', 'E8'].includes(g)) return 'PASS';
  return 'FAIL';
}

function dateLabel(iso, fallback) {
  if (fallback) return fallback;
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return '—';
  }
}

function Info({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

/** Full-screen report card for one published term, laid out like the printed card. */
export default function ReportCardModal({ termId, onClose }) {
  const insets = useSafeAreaInsets();
  const { token, student } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!termId) return;
    let alive = true;
    setData(null);
    setError('');
    apiFetch(`/portal/child/${student?.studentId}/reportcard/${termId}`, token)
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(e.message || 'Could not load the report card'));
    return () => {
      alive = false;
    };
  }, [termId, token, student?.studentId]);

  const results = data?.results ?? [];
  const totals = data?.totals ?? {
    classScore: results.reduce((s, r) => s + (r.classScore ?? 0), 0),
    examScore: results.reduce((s, r) => s + (r.examScore ?? 0), 0),
    totalScore: results.reduce((s, r) => s + (r.totalScore ?? 0), 0),
  };
  const daysPresent = data ? data.daysPresent ?? (data.attendance?.PRESENT ?? 0) + (data.attendance?.LATE ?? 0) : 0;

  return (
    <Modal visible={Boolean(termId)} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.topBar}>
          <Pressable onPress={onClose} hitSlop={12} style={styles.backRow}>
            <Ionicons name="chevron-back" size={22} color={colors.brandNavy} />
            <Text style={styles.topTitle}>Report Card</Text>
          </Pressable>
        </View>

        {!data && !error ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.brandNavy} />
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Ionicons name="document-lock-outline" size={36} color={colors.brandGold} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: insets.bottom + 30 }}>
            <View style={styles.sheet}>
              <View style={styles.header}>
                <Image source={require('../../assets/logo.png')} style={styles.logo} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.schoolName}>{SCHOOL.name}</Text>
                  <Text style={styles.schoolSub}>[{SCHOOL.levels}]</Text>
                  <Text style={styles.schoolSub}>{SCHOOL.contact}</Text>
                  <Text style={[styles.schoolSub, { fontWeight: '800' }]}>{SCHOOL.address}</Text>
                </View>
              </View>
              <View style={styles.divider} />

              <View style={styles.infoGrid}>
                <Info label="Full Name:" value={data.student?.name?.toUpperCase() ?? '—'} />
                <Info label="Academic Year:" value={data.term?.academicYear ?? `${data.term?.year}`} />
                <Info label="Class:" value={data.student?.className ?? '—'} />
                <Info label="Term:" value={data.term?.name?.toUpperCase() ?? '—'} />
                <Info label="No. On Roll:" value={String(data.student?.classSize ?? '—')} />
                <Info label="Attendance:" value={`${daysPresent} / ${data.totalDays ?? 0}`} />
                <Info label="Vacation Date:" value={dateLabel(data.term?.endDate, data.term?.vacationDate)} />
                <Info label="Next Term Begins:" value={dateLabel(data.nextTermBegins, data.nextTermBeginsLabel)} />
              </View>

              <Text style={styles.sectionTitle}>TERM SCORES</Text>
              <View style={styles.table}>
                <View style={[styles.tr, styles.thead]}>
                  <Text style={[styles.th, styles.colSubject]}>SUBJECT</Text>
                  <Text style={[styles.th, styles.colNum]}>CLASS{'\n'}(50%)</Text>
                  <Text style={[styles.th, styles.colNum]}>EXAM{'\n'}(50%)</Text>
                  <Text style={[styles.th, styles.colNum]}>TOTAL{'\n'}(100%)</Text>
                  <Text style={[styles.th, styles.colRemark]}>REMARKS</Text>
                </View>
                {results.map((r) => (
                  <View key={r.subjectId} style={styles.tr}>
                    <Text style={[styles.td, styles.colSubject]}>{r.subjectName?.toUpperCase()}</Text>
                    <Text style={[styles.td, styles.colNum]}>{cell(r.classScore)}</Text>
                    <Text style={[styles.td, styles.colNum]}>{cell(r.examScore)}</Text>
                    <Text style={[styles.td, styles.colNum, styles.bold]}>{cell(r.totalScore)}</Text>
                    <Text style={[styles.td, styles.colRemark]}>{remarkText(r)}</Text>
                  </View>
                ))}
                <View style={[styles.tr, styles.totalRow]}>
                  <Text style={[styles.td, styles.colSubject, styles.bold]}>Total Scores</Text>
                  <Text style={[styles.td, styles.colNum, styles.bold]}>{cell(totals.classScore)}</Text>
                  <Text style={[styles.td, styles.colNum, styles.bold]}>{cell(totals.examScore)}</Text>
                  <Text style={[styles.td, styles.colNum, styles.bold]}>{cell(totals.totalScore)}</Text>
                  <Text style={[styles.td, styles.colRemark]} />
                </View>
              </View>

              <Text style={styles.sectionTitle}>COMMENTS AND REMARKS</Text>
              <View style={styles.table}>
                {[
                  ['CONDUCT', data.conduct],
                  ['INTEREST', data.interest],
                  ["TEACHER'S REMARKS", data.teacherRemarks],
                  ["HEADTEACHER'S REMARKS", data.headmasterRemarks],
                ].map(([label, value]) => (
                  <View key={label} style={styles.tr}>
                    <Text style={[styles.td, styles.commentLabel]}>{label} :</Text>
                    <Text style={[styles.td, styles.commentValue]}>{value ? String(value).toUpperCase() : '—'}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.signatureBox}>
                <Text style={styles.signatureLabel}>HEAD TEACHER&apos;S SIGNATURE</Text>
                <Image
                  source={{ uri: `${API_BASE}/schools/signature` }}
                  style={styles.signature}
                  resizeMode="contain"
                />
              </View>
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

const B = '#94A3B8';
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F1F5F9' },
  topBar: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.white },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  topTitle: { fontSize: 16, fontWeight: '800', color: colors.brandNavy },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  errorText: { fontSize: 14, color: colors.textMuted, textAlign: 'center' },
  sheet: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: '#1E3A5F',
    padding: 12,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 56, height: 56, borderRadius: 28 },
  schoolName: { fontSize: 13, fontWeight: '900', color: '#1E3A5F', textAlign: 'center' },
  schoolSub: { fontSize: 8.5, color: '#475569', textAlign: 'center', marginTop: 2 },
  divider: { height: 2, backgroundColor: colors.brandGold, marginVertical: 10 },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  infoRow: { width: '50%', flexDirection: 'row', flexWrap: 'wrap', paddingVertical: 3, paddingRight: 6 },
  infoLabel: { fontSize: 10, fontWeight: '800', color: '#1E3A5F', marginRight: 3 },
  infoValue: { fontSize: 10, fontWeight: '600', color: colors.text, flexShrink: 1 },
  sectionTitle: {
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '900',
    color: '#1E3A5F',
    letterSpacing: 1,
    marginTop: 8,
    marginBottom: 6,
    textDecorationLine: 'underline',
  },
  table: { borderTopWidth: 1, borderLeftWidth: 1, borderColor: B },
  tr: { flexDirection: 'row' },
  thead: { backgroundColor: '#1E3A5F' },
  th: {
    color: colors.white,
    fontSize: 8.5,
    fontWeight: '800',
    textAlign: 'center',
    paddingVertical: 6,
    paddingHorizontal: 3,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: B,
  },
  td: {
    fontSize: 9.5,
    color: colors.text,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: B,
    textAlign: 'center',
  },
  colSubject: { flex: 2.4, textAlign: 'left' },
  colNum: { flex: 1 },
  colRemark: { flex: 1.9 },
  bold: { fontWeight: '900', color: '#1E3A5F' },
  totalRow: { backgroundColor: '#F1F5F9' },
  commentLabel: { flex: 1.3, textAlign: 'left', fontSize: 8.5, fontWeight: '800', color: '#1E3A5F' },
  commentValue: { flex: 2.7, textAlign: 'left' },
  signatureBox: { alignItems: 'flex-end', marginTop: 12 },
  signatureLabel: { fontSize: 8.5, fontWeight: '800', color: '#1E3A5F' },
  signature: { width: 120, height: 48, marginTop: 4 },
});
