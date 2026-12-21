import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { apiFetch } from '../config/api';
import { colors, radius } from '../theme';

// Fallback if the server can't be reached (same values the API serves)
const DEFAULT_INFO = {
  bank: {
    accountName: 'DEACONS ACADEMY FOUNDATION SCHOOL OF EXCELLENCE',
    accountNumber: '1441000859100',
    bankName: 'ECOBANK',
    branch: 'WESTLANDS',
  },
  momo: {
    number: '0594651837',
    merchantName: 'DEACONS ACADEMY FOUNDATION SCHOOL OF EXCELLENCE',
    merchantId: '504112',
  },
};

function Row({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      {/* selectable: long-press to copy */}
      <Text style={styles.rowValue} selectable>{value}</Text>
    </View>
  );
}

/** School bank + MoMo details for parents who pay outside the app. */
export default function PaymentDetailsCard({ childName }) {
  const [info, setInfo] = useState(DEFAULT_INFO);

  useEffect(() => {
    apiFetch('/schools/payment-info')
      .then((d) => d?.payment && setInfo(d.payment))
      .catch(() => {});
  }, []);

  const reference = childName || "Your child's name";

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Other ways to pay</Text>
      <Text style={styles.sub}>
        Paying with the button above is confirmed instantly. You can also pay directly — use your child&apos;s
        name as the reference. Press and hold a number to copy it.
      </Text>

      <View style={styles.block}>
        <View style={styles.blockHead}>
          <MaterialCommunityIcons name="cellphone" size={16} color={colors.brandGoldDark} />
          <Text style={styles.blockTitle}>Mobile Money</Text>
        </View>
        <Row label="MoMo number" value={info.momo.number} />
        <Row label="Merchant name" value={info.momo.merchantName} />
        <Row label="Merchant ID" value={info.momo.merchantId} />
        <Row label="Reference" value={reference} />
      </View>

      <View style={styles.block}>
        <View style={styles.blockHead}>
          <MaterialCommunityIcons name="bank-outline" size={16} color={colors.brandNavy} />
          <Text style={styles.blockTitle}>Bank</Text>
        </View>
        <Row label="Account name" value={info.bank.accountName} />
        <Row label="Account number" value={info.bank.accountNumber} />
        <Row label="Bank" value={info.bank.bankName} />
        <Row label="Branch" value={info.bank.branch} />
        <Row label="Reference" value={reference} />
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.brandNavyMuted,
    padding: 14,
    marginTop: 14,
    marginBottom: 6,
  },
  title: { fontSize: 15, fontWeight: '900', color: colors.brandNavy },
  sub: { fontSize: 12, color: colors.textMuted, marginTop: 4, lineHeight: 17 },
  block: { marginTop: 12, backgroundColor: colors.cardBlue, borderRadius: 12, padding: 12 },
  blockHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  blockTitle: { fontSize: 12, fontWeight: '900', color: colors.brandNavy, letterSpacing: 0.4, textTransform: 'uppercase' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 4 },
  rowLabel: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  rowValue: { fontSize: 12.5, color: colors.text, fontWeight: '800', textAlign: 'right', flexShrink: 1 },
});
