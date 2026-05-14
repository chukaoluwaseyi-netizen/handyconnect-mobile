import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  SafeAreaView, ScrollView, TextInput, KeyboardAvoidingView,
  Platform, Modal, FlatList,
} from 'react-native';

// ── Colour palette ────────────────────────────────────────────────────────────
const ORANGE = '#F4631E';
const DARK   = '#1A1A2E';

// ── Countries ─────────────────────────────────────────────────────────────────
const COUNTRIES = [
  { name: 'Canada',           flag: '🇨🇦', dial: '+1',   code: 'CA' },
  { name: 'Australia',        flag: '🇦🇺', dial: '+61',  code: 'AU' },
  { name: 'Barbados',         flag: '🇧🇧', dial: '+1246',code: 'BB' },
  { name: 'Brazil',           flag: '🇧🇷', dial: '+55',  code: 'BR' },
  { name: 'China',            flag: '🇨🇳', dial: '+86',  code: 'CN' },
  { name: 'Egypt',            flag: '🇪🇬', dial: '+20',  code: 'EG' },
  { name: 'Ethiopia',         flag: '🇪🇹', dial: '+251', code: 'ET' },
  { name: 'France',           flag: '🇫🇷', dial: '+33',  code: 'FR' },
  { name: 'Germany',          flag: '🇩🇪', dial: '+49',  code: 'DE' },
  { name: 'Ghana',            flag: '🇬🇭', dial: '+233', code: 'GH' },
  { name: 'Haiti',            flag: '🇭🇹', dial: '+509', code: 'HT' },
  { name: 'India',            flag: '🇮🇳', dial: '+91',  code: 'IN' },
  { name: 'Italy',            flag: '🇮🇹', dial: '+39',  code: 'IT' },
  { name: 'Jamaica',          flag: '🇯🇲', dial: '+1876',code: 'JM' },
  { name: 'Japan',            flag: '🇯🇵', dial: '+81',  code: 'JP' },
  { name: 'Kenya',            flag: '🇰🇪', dial: '+254', code: 'KE' },
  { name: 'Mexico',           flag: '🇲🇽', dial: '+52',  code: 'MX' },
  { name: 'New Zealand',      flag: '🇳🇿', dial: '+64',  code: 'NZ' },
  { name: 'Nigeria',          flag: '🇳🇬', dial: '+234', code: 'NG' },
  { name: 'Pakistan',         flag: '🇵🇰', dial: '+92',  code: 'PK' },
  { name: 'Philippines',      flag: '🇵🇭', dial: '+63',  code: 'PH' },
  { name: 'Portugal',         flag: '🇵🇹', dial: '+351', code: 'PT' },
  { name: 'Saudi Arabia',     flag: '🇸🇦', dial: '+966', code: 'SA' },
  { name: 'South Africa',     flag: '🇿🇦', dial: '+27',  code: 'ZA' },
  { name: 'Spain',            flag: '🇪🇸', dial: '+34',  code: 'ES' },
  { name: 'Trinidad & Tobago',flag: '🇹🇹', dial: '+1868',code: 'TT' },
  { name: 'UAE',              flag: '🇦🇪', dial: '+971', code: 'AE' },
  { name: 'United Kingdom',   flag: '🇬🇧', dial: '+44',  code: 'GB' },
  { name: 'United States',    flag: '🇺🇸', dial: '+1',   code: 'US' },
];

// ── Canadian Provinces & Territories ─────────────────────────────────────────
const PROVINCES = [
  { name: 'Alberta',                  code: 'AB' },
  { name: 'British Columbia',         code: 'BC' },
  { name: 'Manitoba',                 code: 'MB' },
  { name: 'New Brunswick',            code: 'NB' },
  { name: 'Newfoundland & Labrador',  code: 'NL' },
  { name: 'Northwest Territories',    code: 'NT' },
  { name: 'Nova Scotia',              code: 'NS' },
  { name: 'Nunavut',                  code: 'NU' },
  { name: 'Ontario',                  code: 'ON' },
  { name: 'Prince Edward Island',     code: 'PE' },
  { name: 'Quebec',                   code: 'QC' },
  { name: 'Saskatchewan',             code: 'SK' },
  { name: 'Yukon',                    code: 'YT' },
];

// ── Format phone: digits → (XXX)-XXX-XXXX ────────────────────────────────────
function formatPhone(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits.length ? `(${digits}` : '';
  if (digits.length <= 6) return `(${digits.slice(0,3)})-${digits.slice(3)}`;
  return `(${digits.slice(0,3)})-${digits.slice(3,6)}-${digits.slice(6)}`;
}

// ── Phone Input with Country Picker ──────────────────────────────────────────
function PhoneInput({ value, onChange }) {
  const [country, setCountry]       = useState(COUNTRIES[0]); // Canada default
  const [modalVisible, setModal]    = useState(false);
  const [search, setSearch]         = useState('');

  const filtered = COUNTRIES.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.dial.includes(search)
  );

  const handleChangeText = (text) => {
    // Allow user to type freely but format on the fly
    const prev = value.replace(/\D/g, '');
    const next = text.replace(/\D/g, '');
    onChange(formatPhone(next));
  };

  return (
    <View style={ph.wrapper}>
      {/* Country code button */}
      <TouchableOpacity style={ph.codeBtn} onPress={() => { setSearch(''); setModal(true); }}>
        <Text style={ph.flag}>{country.flag}</Text>
        <Text style={ph.dial}>{country.dial}</Text>
        <Text style={ph.caret}>▾</Text>
      </TouchableOpacity>

      {/* Divider */}
      <View style={ph.divider} />

      {/* Number input */}
      <TextInput
        style={ph.numberInput}
        placeholder="(416)-000-0000"
        placeholderTextColor="#BBB"
        keyboardType="phone-pad"
        value={value}
        onChangeText={handleChangeText}
        maxLength={14}
      />

      {/* Country picker modal */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={ph.modalContainer}>
          <View style={ph.modalHeader}>
            <Text style={ph.modalTitle}>Select Country</Text>
            <TouchableOpacity onPress={() => setModal(false)}>
              <Text style={ph.modalClose}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Search */}
          <View style={ph.searchWrap}>
            <TextInput
              style={ph.searchInput}
              placeholder="Search country or code…"
              placeholderTextColor="#BBB"
              value={search}
              onChangeText={setSearch}
              autoFocus
            />
          </View>

          <FlatList
            data={filtered}
            keyExtractor={item => item.code}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[ph.countryRow, item.code === country.code && ph.countryRowActive]}
                onPress={() => { setCountry(item); setModal(false); }}
              >
                <Text style={ph.countryFlag}>{item.flag}</Text>
                <Text style={ph.countryName}>{item.name}</Text>
                <Text style={ph.countryDial}>{item.dial}</Text>
                {item.code === country.code && <Text style={ph.countryCheck}>✓</Text>}
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={ph.separator} />}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const ph = StyleSheet.create({
  wrapper:        { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#E5E5E5', borderRadius: 12, backgroundColor: '#FAFAFA', overflow: 'hidden' },
  codeBtn:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12, gap: 4 },
  flag:           { fontSize: 20 },
  dial:           { fontSize: 14, fontWeight: '600', color: DARK, marginLeft: 4 },
  caret:          { fontSize: 10, color: '#999', marginLeft: 2 },
  divider:        { width: 1, height: 24, backgroundColor: '#E0E0E0' },
  numberInput:    { flex: 1, paddingHorizontal: 12, paddingVertical: 12, fontSize: 15, color: DARK },
  // Modal
  modalContainer: { flex: 1, backgroundColor: '#FFF' },
  modalHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  modalTitle:     { fontSize: 18, fontWeight: '700', color: DARK },
  modalClose:     { fontSize: 18, color: '#999', padding: 4 },
  searchWrap:     { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  searchInput:    { borderWidth: 1.5, borderColor: '#E5E5E5', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, color: DARK, backgroundColor: '#FAFAFA' },
  countryRow:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 },
  countryRowActive:{ backgroundColor: '#FFF5F0' },
  countryFlag:    { fontSize: 24, marginRight: 14 },
  countryName:    { flex: 1, fontSize: 15, color: DARK },
  countryDial:    { fontSize: 14, color: '#888', fontWeight: '600', marginRight: 8 },
  countryCheck:   { fontSize: 16, color: ORANGE, fontWeight: '700' },
  separator:      { height: 1, backgroundColor: '#F5F5F5', marginLeft: 58 },
});

// ── Reusable Pin Logo ─────────────────────────────────────────────────────────
function PinLogo({ size = 'large' }) {
  const big = size === 'large';
  return (
    <View style={pinStyles.wrapper}>
      <View style={[pinStyles.circle, big ? pinStyles.circleLg : pinStyles.circleSm]}>
        <View style={[pinStyles.ring, big ? pinStyles.ringLg : pinStyles.ringSm]}>
          <Text style={{ fontSize: big ? 34 : 20 }}>🛠️</Text>
        </View>
      </View>
      <View style={[pinStyles.point, big ? pinStyles.pointLg : pinStyles.pointSm]} />
      <View style={[pinStyles.shadow, big ? pinStyles.shadowLg : pinStyles.shadowSm]} />
    </View>
  );
}

const pinStyles = StyleSheet.create({
  wrapper:   { alignItems: 'center' },
  circle:    { backgroundColor: ORANGE, alignItems: 'center', justifyContent: 'center', shadowColor: ORANGE, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.55, shadowRadius: 16, elevation: 12 },
  circleLg:  { width: 86, height: 86, borderRadius: 43 },
  circleSm:  { width: 50, height: 50, borderRadius: 25 },
  ring:      { borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' },
  ringLg:    { width: 66, height: 66, borderRadius: 33 },
  ringSm:    { width: 38, height: 38, borderRadius: 19 },
  point:     { borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: ORANGE, marginTop: -2 },
  pointLg:   { borderLeftWidth: 16, borderRightWidth: 16, borderTopWidth: 22 },
  pointSm:   { borderLeftWidth: 9, borderRightWidth: 9, borderTopWidth: 13 },
  shadow:    { borderRadius: 10, backgroundColor: 'rgba(244,99,30,0.3)', marginTop: 4 },
  shadowLg:  { width: 20, height: 6 },
  shadowSm:  { width: 12, height: 4 },
});


// ══════════════════════════════════════════════════════════════════════════════
// SCREEN 1 — Welcome / Landing
// ══════════════════════════════════════════════════════════════════════════════
function WelcomeScreen({ navigate }) {
  return (
    <SafeAreaView style={s.container}>
      <StatusBar style="light" />
      <View style={s.hero}>
        <PinLogo size="large" />
        <Text style={s.appName}>HandyConnect</Text>
        <Text style={s.tagline}>Your trusted handyman, on demand.</Text>
      </View>
      <View style={s.card}>
        <Text style={s.welcomeText}>Welcome</Text>
        <Text style={s.subText}>
          Connect with skilled handymen near you — fast, safe, and reliable.
        </Text>
        <TouchableOpacity style={s.btnPrimary} onPress={() => navigate('RoleSelect')}>
          <Text style={s.btnPrimaryText}>Create an Account</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.btnSecondary} onPress={() => navigate('Login')}>
          <Text style={s.btnSecondaryText}>Log In</Text>
        </TouchableOpacity>
        <Text style={s.termsText}>
          By continuing, you agree to our{' '}
          <Text style={s.termsLink}>Terms of Service</Text> and{' '}
          <Text style={s.termsLink}>Privacy Policy</Text>.
        </Text>
      </View>
    </SafeAreaView>
  );
}


// ══════════════════════════════════════════════════════════════════════════════
// SCREEN 2 — Role Selection
// ══════════════════════════════════════════════════════════════════════════════
function RoleSelectScreen({ navigate }) {
  const [selected, setSelected] = useState(null); // 'client' | 'handyman'

  return (
    <SafeAreaView style={s.container}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={s.roleHeader}>
        <TouchableOpacity onPress={() => navigate('Welcome')} style={s.backBtn}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <PinLogo size="small" />
      </View>

      {/* Content */}
      <View style={s.card}>
        <Text style={s.welcomeText}>I am joining as a…</Text>
        <Text style={s.subText}>
          Choose your role. You can always create a separate account for the other role later.
        </Text>

        {/* Client card */}
        <TouchableOpacity
          style={[s.roleCard, selected === 'client' && s.roleCardActive]}
          onPress={() => setSelected('client')}
          activeOpacity={0.8}
        >
          <View style={[s.roleIconBox, selected === 'client' && s.roleIconBoxActive]}>
            <Text style={s.roleIconText}>🏠</Text>
          </View>
          <View style={s.roleInfo}>
            <Text style={[s.roleTitle, selected === 'client' && s.roleTitleActive]}>
              Client
            </Text>
            <Text style={s.roleDesc}>
              I need a skilled handyman for a job at my home or property.
            </Text>
          </View>
          <View style={[s.roleRadio, selected === 'client' && s.roleRadioActive]}>
            {selected === 'client' && <View style={s.roleRadioDot} />}
          </View>
        </TouchableOpacity>

        {/* Handyman card */}
        <TouchableOpacity
          style={[s.roleCard, selected === 'handyman' && s.roleCardActive]}
          onPress={() => setSelected('handyman')}
          activeOpacity={0.8}
        >
          <View style={[s.roleIconBox, selected === 'handyman' && s.roleIconBoxActive]}>
            <Text style={s.roleIconText}>🛠️</Text>
          </View>
          <View style={s.roleInfo}>
            <Text style={[s.roleTitle, selected === 'handyman' && s.roleTitleActive]}>
              Handyman
            </Text>
            <Text style={s.roleDesc}>
              I offer skilled services and want to earn by completing jobs nearby.
            </Text>
          </View>
          <View style={[s.roleRadio, selected === 'handyman' && s.roleRadioActive]}>
            {selected === 'handyman' && <View style={s.roleRadioDot} />}
          </View>
        </TouchableOpacity>

        {/* Continue */}
        <TouchableOpacity
          style={[s.btnPrimary, !selected && s.btnDisabled]}
          disabled={!selected}
          onPress={() => navigate(selected === 'client' ? 'SignUpClient' : 'SignUpHandyman')}
        >
          <Text style={s.btnPrimaryText}>Continue</Text>
        </TouchableOpacity>

        <Text style={s.loginPrompt}>
          Already have an account?{' '}
          <Text style={s.termsLink} onPress={() => navigate('Login')}>Log In</Text>
        </Text>
      </View>
    </SafeAreaView>
  );
}


// ══════════════════════════════════════════════════════════════════════════════
// SCREEN 3 — Handyman Sign Up
// ══════════════════════════════════════════════════════════════════════════════
const SERVICE_CATEGORIES = [
  { id: 'plumbing',            label: 'Plumbing',            icon: '🔧' },
  { id: 'carpentry',           label: 'Carpentry',           icon: '🪚' },
  { id: 'cleaning',            label: 'Cleaning',            icon: '🧹' },
  { id: 'painting',            label: 'Painting',            icon: '🎨' },
  { id: 'electrical',          label: 'Electrical',          icon: '⚡' },
  { id: 'interior-decoration', label: 'Interior Decoration', icon: '🛋️' },
  { id: 'creative-design',     label: 'Creative Design',     icon: '✏️' },
  { id: 'party-planning',      label: 'Party Planning',      icon: '🎉' },
  { id: 'landscaping',         label: 'Landscaping',         icon: '🌿' },
];

function SignUpHandymanScreen({ navigate }) {
  const [firstName, setFirstName]   = useState('');
  const [lastName, setLastName]     = useState('');
  const [email, setEmail]           = useState('');
  const [phone, setPhone]           = useState('');
  const [password, setPassword]     = useState('');
  const [showPass, setShowPass]     = useState(false);
  const [categories, setCategories] = useState([]);

  const toggleCategory = (id) => {
    setCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const canContinue = firstName && lastName && email && phone && password.length >= 6 && categories.length > 0;

  return (
    <SafeAreaView style={s.container}>
      <StatusBar style="light" />

      {/* Dark top header */}
      <View style={s.roleHeader}>
        <TouchableOpacity onPress={() => navigate('RoleSelect')} style={s.backBtn}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <PinLogo size="small" />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={su.scroll} contentContainerStyle={su.scrollContent} showsVerticalScrollIndicator={false}>

          <Text style={s.welcomeText}>Create your{'\n'}Handyman account</Text>
          <Text style={[s.subText, { marginBottom: 20 }]}>
            Fill in your details to start receiving jobs near you.
          </Text>

          {/* Name row */}
          <View style={su.row}>
            <View style={[su.inputWrap, { flex: 1, marginRight: 8 }]}>
              <Text style={su.label}>First Name</Text>
              <TextInput style={su.input} placeholder="John" placeholderTextColor="#BBB"
                value={firstName} onChangeText={setFirstName} />
            </View>
            <View style={[su.inputWrap, { flex: 1 }]}>
              <Text style={su.label}>Last Name</Text>
              <TextInput style={su.input} placeholder="Smith" placeholderTextColor="#BBB"
                value={lastName} onChangeText={setLastName} />
            </View>
          </View>

          {/* Email */}
          <View style={su.inputWrap}>
            <Text style={su.label}>Email Address</Text>
            <TextInput style={su.input} placeholder="john@email.com" placeholderTextColor="#BBB"
              keyboardType="email-address" autoCapitalize="none"
              value={email} onChangeText={setEmail} />
          </View>

          {/* Phone */}
          <View style={su.inputWrap}>
            <Text style={su.label}>Phone Number</Text>
            <PhoneInput value={phone} onChange={setPhone} />
          </View>

          {/* Password */}
          <View style={su.inputWrap}>
            <Text style={su.label}>Password</Text>
            <View style={su.passwordRow}>
              <TextInput style={[su.input, { flex: 1, borderWidth: 0 }]}
                placeholder="Min. 6 characters" placeholderTextColor="#BBB"
                secureTextEntry={!showPass}
                value={password} onChangeText={setPassword} />
              <TouchableOpacity onPress={() => setShowPass(p => !p)} style={su.eyeBtn}>
                <Text style={su.eyeText}>{showPass ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Service categories */}
          <Text style={su.label}>Your Services{' '}
            <Text style={su.labelHint}>(select all that apply)</Text>
          </Text>
          <View style={su.chips}>
            {SERVICE_CATEGORIES.map(cat => {
              const active = categories.includes(cat.id);
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[su.chip, active && su.chipActive]}
                  onPress={() => toggleCategory(cat.id)}
                  activeOpacity={0.75}
                >
                  <Text style={su.chipIcon}>{cat.icon}</Text>
                  <Text style={[su.chipLabel, active && su.chipLabelActive]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Continue button */}
          <TouchableOpacity
            style={[s.btnPrimary, !canContinue && s.btnDisabled, { marginTop: 8 }]}
            disabled={!canContinue}
            onPress={() => navigate('Welcome')}
          >
            <Text style={s.btnPrimaryText}>Continue →</Text>
          </TouchableOpacity>

          <Text style={s.termsText}>
            By signing up, you agree to our{' '}
            <Text style={s.termsLink}>Terms of Service</Text> and{' '}
            <Text style={s.termsLink}>Privacy Policy</Text>.
          </Text>

          <View style={{ height: 20 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const su = StyleSheet.create({
  scroll:        { backgroundColor: '#FFF', borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 20 },
  row:           { flexDirection: 'row', marginBottom: 0 },
  inputWrap:     { marginBottom: 16 },
  label:         { fontSize: 13, fontWeight: '600', color: DARK, marginBottom: 6 },
  labelHint:     { fontSize: 12, fontWeight: '400', color: '#999' },
  input:         { borderWidth: 1.5, borderColor: '#E5E5E5', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: DARK, backgroundColor: '#FAFAFA' },
  passwordRow:   { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#E5E5E5', borderRadius: 12, backgroundColor: '#FAFAFA', paddingRight: 4 },
  eyeBtn:        { paddingHorizontal: 10, paddingVertical: 10 },
  eyeText:       { fontSize: 18 },
  chips:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip:          { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: '#E5E5E5', backgroundColor: '#FAFAFA', marginBottom: 4 },
  chipActive:    { borderColor: ORANGE, backgroundColor: '#FFF5F0' },
  chipIcon:      { fontSize: 15, marginRight: 5 },
  chipLabel:     { fontSize: 13, color: '#555', fontWeight: '500' },
  chipLabelActive:{ color: ORANGE, fontWeight: '700' },
});


// ══════════════════════════════════════════════════════════════════════════════
// SCREEN 4 — Client Sign Up
// ══════════════════════════════════════════════════════════════════════════════
function SignUpClientScreen({ navigate }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName]   = useState('');
  const [email, setEmail]         = useState('');
  const [phone, setPhone]         = useState('');
  const [password, setPassword]   = useState('');
  const [showPass, setShowPass]   = useState(false);
  const [apt, setApt]             = useState('');
  const [street, setStreet]       = useState('');
  const [city, setCity]           = useState('');
  const [province, setProvince]   = useState(null);
  const [postal, setPostal]       = useState('');
  const [provModal, setProvModal] = useState(false);

  const canContinue = firstName && lastName && email && phone && password.length >= 6;

  return (
    <SafeAreaView style={s.container}>
      <StatusBar style="light" />
      <View style={s.roleHeader}>
        <TouchableOpacity onPress={() => navigate('RoleSelect')} style={s.backBtn}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <PinLogo size="small" />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={su.scroll} contentContainerStyle={su.scrollContent} showsVerticalScrollIndicator={false}>

          <Text style={s.welcomeText}>Create your{'\n'}Client account</Text>
          <Text style={[s.subText, { marginBottom: 20 }]}>
            Find and book skilled handymen near you in minutes.
          </Text>

          {/* Name row */}
          <View style={su.row}>
            <View style={[su.inputWrap, { flex: 1, marginRight: 8 }]}>
              <Text style={su.label}>First Name</Text>
              <TextInput style={su.input} placeholder="Jane" placeholderTextColor="#BBB"
                value={firstName} onChangeText={setFirstName} />
            </View>
            <View style={[su.inputWrap, { flex: 1 }]}>
              <Text style={su.label}>Last Name</Text>
              <TextInput style={su.input} placeholder="Doe" placeholderTextColor="#BBB"
                value={lastName} onChangeText={setLastName} />
            </View>
          </View>

          {/* Email */}
          <View style={su.inputWrap}>
            <Text style={su.label}>Email Address</Text>
            <TextInput style={su.input} placeholder="jane@email.com" placeholderTextColor="#BBB"
              keyboardType="email-address" autoCapitalize="none"
              value={email} onChangeText={setEmail} />
          </View>

          {/* Phone */}
          <View style={su.inputWrap}>
            <Text style={su.label}>Phone Number</Text>
            <PhoneInput value={phone} onChange={setPhone} />
          </View>

          {/* Password */}
          <View style={su.inputWrap}>
            <Text style={su.label}>Password</Text>
            <View style={su.passwordRow}>
              <TextInput style={[su.input, { flex: 1, borderWidth: 0 }]}
                placeholder="Min. 6 characters" placeholderTextColor="#BBB"
                secureTextEntry={!showPass}
                value={password} onChangeText={setPassword} />
              <TouchableOpacity onPress={() => setShowPass(p => !p)} style={su.eyeBtn}>
                <Text style={su.eyeText}>{showPass ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Default Address */}
          <Text style={[su.label, { marginBottom: 10 }]}>
            Default Address{' '}
            <Text style={su.labelHint}>(optional)</Text>
          </Text>

          {/* Apt / Suite */}
          <View style={su.inputWrap}>
            <Text style={su.label}>Apt / Suite</Text>
            <TextInput style={su.input} placeholder="e.g. Unit 4B" placeholderTextColor="#BBB"
              value={apt} onChangeText={setApt} />
          </View>

          {/* Street number and name */}
          <View style={su.inputWrap}>
            <Text style={su.label}>Street Number & Name</Text>
            <TextInput style={su.input} placeholder="e.g. 123 Main Street" placeholderTextColor="#BBB"
              value={street} onChangeText={setStreet} />
          </View>

          {/* City */}
          <View style={su.inputWrap}>
            <Text style={su.label}>City</Text>
            <TextInput style={su.input} placeholder="e.g. Toronto" placeholderTextColor="#BBB"
              value={city} onChangeText={setCity} />
          </View>

          {/* Province + Postal side by side */}
          <View style={su.row}>
            {/* Province dropdown */}
            <View style={[su.inputWrap, { flex: 1.4, marginRight: 8 }]}>
              <Text style={su.label}>Province / Territory</Text>
              <TouchableOpacity
                style={[su.input, cl.provinceBtn]}
                onPress={() => setProvModal(true)}
              >
                <Text style={province ? cl.provinceBtnText : cl.provincePlaceholder}>
                  {province ? province.name : 'Select…'}
                </Text>
                <Text style={cl.provinceCaretText}>▾</Text>
              </TouchableOpacity>
            </View>

            {/* Postal code */}
            <View style={[su.inputWrap, { flex: 1 }]}>
              <Text style={su.label}>Postal Code</Text>
              <TextInput style={su.input} placeholder="A1A 1A1" placeholderTextColor="#BBB"
                autoCapitalize="characters"
                maxLength={7}
                value={postal}
                onChangeText={t => {
                  const clean = t.replace(/\s/g, '').toUpperCase().slice(0, 6);
                  setPostal(clean.length > 3 ? clean.slice(0,3) + ' ' + clean.slice(3) : clean);
                }}
              />
            </View>
          </View>

          {/* Province picker modal */}
          <Modal visible={provModal} animationType="slide" presentationStyle="pageSheet">
            <SafeAreaView style={ph.modalContainer}>
              <View style={ph.modalHeader}>
                <Text style={ph.modalTitle}>Province / Territory</Text>
                <TouchableOpacity onPress={() => setProvModal(false)}>
                  <Text style={ph.modalClose}>✕</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                data={PROVINCES}
                keyExtractor={item => item.code}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[ph.countryRow, province?.code === item.code && ph.countryRowActive]}
                    onPress={() => { setProvince(item); setProvModal(false); }}
                  >
                    <Text style={[ph.countryName, { fontSize: 15 }]}>{item.name}</Text>
                    <Text style={ph.countryDial}>{item.code}</Text>
                    {province?.code === item.code && <Text style={ph.countryCheck}>✓</Text>}
                  </TouchableOpacity>
                )}
                ItemSeparatorComponent={() => <View style={ph.separator} />}
              />
            </SafeAreaView>
          </Modal>

          {/* Info banner */}
          <View style={cl.infoBanner}>
            <Text style={cl.infoIcon}>📍</Text>
            <Text style={cl.infoText}>
              Your address helps us find the nearest available handyman when you request a job.
            </Text>
          </View>

          {/* Continue */}
          <TouchableOpacity
            style={[s.btnPrimary, !canContinue && s.btnDisabled, { marginTop: 8 }]}
            disabled={!canContinue}
            onPress={() => navigate('Login')}
          >
            <Text style={s.btnPrimaryText}>Create Account →</Text>
          </TouchableOpacity>

          <Text style={s.termsText}>
            By signing up, you agree to our{' '}
            <Text style={s.termsLink}>Terms of Service</Text> and{' '}
            <Text style={s.termsLink}>Privacy Policy</Text>.
          </Text>

          <View style={{ height: 20 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const cl = StyleSheet.create({
  infoBanner:          { flexDirection: 'row', backgroundColor: '#F0F7FF', borderRadius: 12, padding: 14, marginBottom: 20, alignItems: 'flex-start' },
  infoIcon:            { fontSize: 18, marginRight: 10, marginTop: 1 },
  infoText:            { flex: 1, fontSize: 13, color: '#555', lineHeight: 20 },
  provinceBtn:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  provinceBtnText:     { fontSize: 15, color: DARK },
  provincePlaceholder: { fontSize: 15, color: '#BBB' },
  provinceCaretText:   { fontSize: 11, color: '#999' },
});


// ══════════════════════════════════════════════════════════════════════════════
// SCREEN 5 — Log In
// ══════════════════════════════════════════════════════════════════════════════
function LoginScreen({ navigate }) {
  const [identifier, setIdentifier] = useState(''); // email or phone
  const [password, setPassword]     = useState('');
  const [showPass, setShowPass]     = useState(false);
  const [usePhone, setUsePhone]     = useState(false);
  const [phone, setPhone]           = useState('');

  const canLogin = (usePhone ? phone.length >= 9 : identifier.length > 4) && password.length >= 6;

  return (
    <SafeAreaView style={s.container}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={s.roleHeader}>
        <TouchableOpacity onPress={() => navigate('Welcome')} style={s.backBtn}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <PinLogo size="small" />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={su.scroll} contentContainerStyle={su.scrollContent} showsVerticalScrollIndicator={false}>

          <Text style={s.welcomeText}>Welcome{'\n'}back 👋</Text>
          <Text style={[s.subText, { marginBottom: 24 }]}>
            Log in to your HandyConnect account.
          </Text>

          {/* Toggle: Email vs Phone */}
          <View style={lg.toggle}>
            <TouchableOpacity
              style={[lg.toggleBtn, !usePhone && lg.toggleActive]}
              onPress={() => setUsePhone(false)}
            >
              <Text style={[lg.toggleText, !usePhone && lg.toggleTextActive]}>Email</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[lg.toggleBtn, usePhone && lg.toggleActive]}
              onPress={() => setUsePhone(true)}
            >
              <Text style={[lg.toggleText, usePhone && lg.toggleTextActive]}>Phone</Text>
            </TouchableOpacity>
          </View>

          {/* Email or Phone input */}
          <View style={su.inputWrap}>
            <Text style={su.label}>{usePhone ? 'Phone Number' : 'Email Address'}</Text>
            {usePhone
              ? <PhoneInput value={phone} onChange={setPhone} />
              : <TextInput style={su.input}
                  placeholder="you@email.com" placeholderTextColor="#BBB"
                  keyboardType="email-address" autoCapitalize="none"
                  value={identifier} onChangeText={setIdentifier} />
            }
          </View>

          {/* Password */}
          <View style={su.inputWrap}>
            <View style={lg.passwordHeader}>
              <Text style={su.label}>Password</Text>
              <TouchableOpacity>
                <Text style={lg.forgotText}>Forgot password?</Text>
              </TouchableOpacity>
            </View>
            <View style={su.passwordRow}>
              <TextInput style={[su.input, { flex: 1, borderWidth: 0 }]}
                placeholder="Enter your password" placeholderTextColor="#BBB"
                secureTextEntry={!showPass}
                value={password} onChangeText={setPassword} />
              <TouchableOpacity onPress={() => setShowPass(p => !p)} style={su.eyeBtn}>
                <Text style={su.eyeText}>{showPass ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Log In button */}
          <TouchableOpacity
            style={[s.btnPrimary, !canLogin && s.btnDisabled, { marginTop: 8 }]}
            disabled={!canLogin}
            onPress={() => navigate('Welcome')}
          >
            <Text style={s.btnPrimaryText}>Log In</Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={lg.dividerRow}>
            <View style={lg.dividerLine} />
            <Text style={lg.dividerText}>or</Text>
            <View style={lg.dividerLine} />
          </View>

          {/* Social login */}
          <TouchableOpacity style={lg.socialBtn}>
            <Text style={lg.socialIcon}>🍎</Text>
            <Text style={lg.socialText}>Continue with Apple</Text>
          </TouchableOpacity>
          <TouchableOpacity style={lg.socialBtn}>
            <Text style={lg.socialIcon}>G</Text>
            <Text style={lg.socialText}>Continue with Google</Text>
          </TouchableOpacity>

          {/* Sign up prompt */}
          <Text style={[s.loginPrompt, { marginTop: 24 }]}>
            Don't have an account?{' '}
            <Text style={s.termsLink} onPress={() => navigate('RoleSelect')}>Sign Up</Text>
          </Text>

          <View style={{ height: 20 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const lg = StyleSheet.create({
  toggle:          { flexDirection: 'row', backgroundColor: '#F2F2F2', borderRadius: 12, padding: 4, marginBottom: 20 },
  toggleBtn:       { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  toggleActive:    { backgroundColor: '#FFF', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  toggleText:      { fontSize: 14, fontWeight: '600', color: '#999' },
  toggleTextActive:{ color: DARK },
  passwordHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  forgotText:      { fontSize: 13, color: ORANGE, fontWeight: '600' },
  dividerRow:      { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine:     { flex: 1, height: 1, backgroundColor: '#E5E5E5' },
  dividerText:     { marginHorizontal: 12, fontSize: 13, color: '#999' },
  socialBtn:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#E5E5E5', borderRadius: 14, paddingVertical: 14, marginBottom: 12, backgroundColor: '#FAFAFA' },
  socialIcon:      { fontSize: 18, marginRight: 10, fontWeight: '700' },
  socialText:      { fontSize: 15, fontWeight: '600', color: DARK },
});


// ══════════════════════════════════════════════════════════════════════════════
// PLACEHOLDER — Coming Soon
// ══════════════════════════════════════════════════════════════════════════════
function ComingSoonScreen({ title, navigate }) {
  return (
    <SafeAreaView style={[s.container, { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }]}>
      <StatusBar style="light" />
      <PinLogo size="small" />
      <Text style={[s.appName, { marginTop: 20 }]}>{title}</Text>
      <Text style={[s.tagline, { marginBottom: 40 }]}>Coming next…</Text>
      <TouchableOpacity
        style={[s.btnPrimary, { width: '100%' }]}
        onPress={() => navigate('RoleSelect')}
      >
        <Text style={s.btnPrimaryText}>← Go Back</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}


// ══════════════════════════════════════════════════════════════════════════════
// ROOT — Simple screen router
// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [screen, setScreen] = useState('Welcome');
  const navigate = (name) => setScreen(name);

  if (screen === 'Welcome')       return <WelcomeScreen navigate={navigate} />;
  if (screen === 'RoleSelect')    return <RoleSelectScreen navigate={navigate} />;
  if (screen === 'Login')         return <LoginScreen navigate={navigate} />;
  if (screen === 'SignUpClient')  return <SignUpClientScreen navigate={navigate} />;
  if (screen === 'SignUpHandyman')return <SignUpHandymanScreen navigate={navigate} />;
  return <WelcomeScreen navigate={navigate} />;
}


// ══════════════════════════════════════════════════════════════════════════════
// SHARED STYLES
// ══════════════════════════════════════════════════════════════════════════════
const s = StyleSheet.create({
  container:   { flex: 1, backgroundColor: DARK },
  hero:        { flex: 1, backgroundColor: DARK, alignItems: 'center', justifyContent: 'center', paddingTop: 40 },
  appName:     { fontSize: 36, fontWeight: '800', color: '#FFFFFF', letterSpacing: 1 },
  tagline:     { fontSize: 15, color: '#A0A0B0', marginTop: 8 },

  // Card
  card:        { backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 24, paddingTop: 32, paddingBottom: 40 },
  welcomeText: { fontSize: 24, fontWeight: '700', color: DARK, marginBottom: 6 },
  subText:     { fontSize: 14, color: '#666', lineHeight: 22, marginBottom: 24 },

  // Buttons
  btnPrimary:      { backgroundColor: ORANGE, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 14, shadowColor: ORANGE, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  btnPrimaryText:  { color: '#FFF', fontSize: 16, fontWeight: '700' },
  btnSecondary:    { borderWidth: 2, borderColor: DARK, borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginBottom: 24 },
  btnSecondaryText:{ color: DARK, fontSize: 16, fontWeight: '700' },
  btnDisabled:     { backgroundColor: '#CCC', shadowOpacity: 0, elevation: 0 },

  // Terms
  termsText:   { fontSize: 12, color: '#999', textAlign: 'center', lineHeight: 18 },
  termsLink:   { color: ORANGE, fontWeight: '600' },
  loginPrompt: { fontSize: 13, color: '#888', textAlign: 'center', marginTop: 8 },

  // Role select header
  roleHeader:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 24, paddingHorizontal: 20, position: 'relative' },
  backBtn:     { position: 'absolute', left: 20 },
  backArrow:   { fontSize: 24, color: '#FFF' },

  // Role cards
  roleCard:        { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: '#E5E5E5', borderRadius: 16, padding: 16, marginBottom: 14 },
  roleCardActive:  { borderColor: ORANGE, backgroundColor: '#FFF5F0' },
  roleIconBox:     { width: 52, height: 52, borderRadius: 14, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  roleIconBoxActive:{ backgroundColor: '#FFE8DC' },
  roleIconText:    { fontSize: 26 },
  roleInfo:        { flex: 1 },
  roleTitle:       { fontSize: 16, fontWeight: '700', color: DARK, marginBottom: 3 },
  roleTitleActive: { color: ORANGE },
  roleDesc:        { fontSize: 12, color: '#777', lineHeight: 18 },
  roleRadio:       { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#CCC', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  roleRadioActive: { borderColor: ORANGE },
  roleRadioDot:    { width: 11, height: 11, borderRadius: 6, backgroundColor: ORANGE },
});
