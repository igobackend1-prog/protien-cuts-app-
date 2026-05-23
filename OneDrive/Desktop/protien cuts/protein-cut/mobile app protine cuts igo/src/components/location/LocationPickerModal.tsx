/**
 * LocationPickerModal
 * – Web  : Leaflet.js (OpenStreetMap) inside iframe, click/drag to pick
 * – Native: react-native-maps with fixed-center pin (drag map)
 * Both confirm → save to Zustand → header updates instantly
 */
import React, {
  useState, useEffect, useRef, useCallback, createElement,
} from 'react';
import {
  View, Text, Modal, StyleSheet, TouchableOpacity,
  TextInput, ActivityIndicator, Platform, Animated,
  Keyboard, FlatList, Dimensions, StatusBar,
} from 'react-native';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, BorderRadius, Shadow } from '../../theme';
import { useLocationStore } from '../../store/locationStore';
import { Address } from '../../types';
import Toast from 'react-native-toast-message';

/* ── react-native-maps (native only) ─────────────────────────────────── */
let MapView: any = null;
if (Platform.OS !== 'web') {
  MapView = require('react-native-maps').default;
}

const { height: SH, width: SW } = Dimensions.get('window');

/* ── Nominatim free reverse-geocode & search (no API key) ─────────────── */
const NOM  = 'https://nominatim.openstreetmap.org';
const HDR  = { 'Accept-Language': 'en', 'User-Agent': 'ProteinCutApp/1.0' };

async function revGeo(lat: number, lng: number): Promise<string> {
  try {
    const res  = await fetch(`${NOM}/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`, { headers: HDR });
    const data = await res.json();
    const a    = data.address ?? {};
    const parts = [
      a.road || a.pedestrian || a.street || a.name,
      a.suburb || a.neighbourhood || a.village,
      a.city || a.town || a.county,
      a.state,
      a.postcode,
    ].filter(Boolean);
    return parts.join(', ') || data.display_name || 'Unknown location';
  } catch { return 'Could not fetch address'; }
}

async function searchNom(q: string): Promise<any[]> {
  try {
    const res = await fetch(
      `${NOM}/search?q=${encodeURIComponent(q)}&format=json&limit=6&addressdetails=1&countrycodes=in`,
      { headers: HDR },
    );
    return res.json();
  } catch { return []; }
}

/* ── Leaflet HTML (injected into iframe on web) ───────────────────────── */
const buildLeafletHTML = (lat: number, lng: number) => `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body,#map{width:100%;height:100%;overflow:hidden}
  .leaflet-control-attribution{font-size:9px;opacity:.6}
  .leaflet-control-zoom{border:none!important;box-shadow:0 2px 8px rgba(0,0,0,.2)!important}
  .leaflet-control-zoom a{border-radius:8px!important;font-size:16px!important}
  .pin-icon{font-size:30px;line-height:1;
    filter:drop-shadow(0 3px 6px rgba(0,0,0,.45));
    cursor:grab;user-select:none}
</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
(function(){
  var lat=${lat}, lng=${lng};

  var map = L.map('map',{
    zoomControl:true,
    doubleClickZoom:false
  }).setView([lat,lng],15);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom:19,
    attribution:'© OpenStreetMap'
  }).addTo(map);

  var pinIcon = L.divIcon({
    html:'<div class="pin-icon">📍</div>',
    className:'',
    iconSize:[30,30],
    iconAnchor:[15,30],
    popupAnchor:[0,-30]
  });

  var marker = L.marker([lat,lng],{icon:pinIcon,draggable:true}).addTo(map);

  function notify(la,ln){
    try{
      window.parent.postMessage(JSON.stringify({type:'PC_LOC',lat:la,lng:ln}),'*');
    }catch(e){}
  }

  // drag end → notify parent
  marker.on('dragend',function(){
    var p=marker.getLatLng();
    notify(p.lat,p.lng);
  });

  // click on map → move marker + notify
  map.on('click',function(e){
    marker.setLatLng(e.latlng);
    map.panTo(e.latlng);
    notify(e.latlng.lat,e.latlng.lng);
  });

  // receive moveTo from parent (GPS or search)
  window.addEventListener('message',function(evt){
    try{
      var d=JSON.parse(evt.data);
      if(d.type==='PC_MOVE'){
        var ll=L.latLng(d.lat,d.lng);
        marker.setLatLng(ll);
        map.setView(ll,15,{animate:true});
        notify(d.lat,d.lng);  // echo back so parent gets address update
      }
    }catch(x){}
  });

  // Tell parent map is ready
  try{
    window.parent.postMessage(JSON.stringify({type:'PC_READY'}),'*');
  }catch(e){}
})();
</script>
</body>
</html>`;

/* ════════════════════════════════════════════════════════════════════════
   PROPS
════════════════════════════════════════════════════════════════════════ */
interface Props { visible: boolean; onClose: () => void; }

/* ════════════════════════════════════════════════════════════════════════
   ENTRY POINT — routes to web or native picker
════════════════════════════════════════════════════════════════════════ */
export const LocationPickerModal: React.FC<Props> = (props) =>
  Platform.OS === 'web' ? <WebMapPicker {...props} /> : <NativeMapPicker {...props} />;

/* ════════════════════════════════════════════════════════════════════════
   WEB MAP PICKER
════════════════════════════════════════════════════════════════════════ */
const WebMapPicker: React.FC<Props> = ({ visible, onClose }) => {
  const insets = useSafeAreaInsets();
  const { setSelectedAddress } = useLocationStore();

  const [coords, setCoords]       = useState({ lat: 13.0827, lng: 80.2707 });
  const [address, setAddress]     = useState('');
  const [query,   setQuery]       = useState('');
  const [suggs,   setSuggs]       = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [revLoading, setRevLoad]  = useState(false);
  const [gpsLoading, setGpsLoad]  = useState(false);
  const [mapReady,   setMapReady] = useState(false);
  const [errMsg,     setErrMsg]   = useState('');

  const slideAnim = useRef(new Animated.Value(SH)).current;
  const overlayOp = useRef(new Animated.Value(0)).current;
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const revTimer  = useRef<any>(null);
  const schTimer  = useRef<any>(null);

  /* ─ animate ─ */
  useEffect(() => {
    if (visible) {
      setQuery(''); setSuggs([]); setErrMsg(''); setAddress(''); setMapReady(false);
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
        Animated.timing(overlayOp, { toValue: 1, duration: 240, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: SH, duration: 270, useNativeDriver: true }),
        Animated.timing(overlayOp, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  /* ─ listen for iframe messages ─ */
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handler = (e: MessageEvent) => {
      try {
        const d = JSON.parse(typeof e.data === 'string' ? e.data : JSON.stringify(e.data));
        if (d.type === 'PC_READY') {
          // map loaded → run GPS
          setMapReady(true);
          detectGPS(true);
        }
        if (d.type === 'PC_LOC') {
          const { lat, lng } = d;
          setCoords({ lat, lng });
          fetchAddress(lat, lng);
        }
      } catch {}
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  /* ─ push coords to iframe ─ */
  const pushToMap = useCallback((lat: number, lng: number) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ type: 'PC_MOVE', lat, lng }), '*',
      );
    } catch {}
  }, []);

  /* ─ reverse geocode (debounced) ─ */
  const fetchAddress = useCallback((lat: number, lng: number) => {
    if (revTimer.current) clearTimeout(revTimer.current);
    setRevLoad(true);
    revTimer.current = setTimeout(async () => {
      const a = await revGeo(lat, lng);
      setAddress(a);
      setQuery(a);
      setRevLoad(false);
    }, 500);
  }, []);

  /* ─ GPS detect ─ */
  const detectGPS = useCallback((silent = false) => {
    if (!silent) setGpsLoad(true);
    if (!navigator?.geolocation) {
      setErrMsg('GPS not supported — click map to pick location');
      setGpsLoad(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setCoords({ lat, lng });
        pushToMap(lat, lng);
        fetchAddress(lat, lng);
        setGpsLoad(false);
      },
      () => {
        setErrMsg('Location denied — click on map to select');
        setGpsLoad(false);
      },
      { timeout: 10000 },
    );
  }, [pushToMap, fetchAddress]);

  /* ─ search ─ */
  const handleSearch = (text: string) => {
    setQuery(text);
    if (schTimer.current) clearTimeout(schTimer.current);
    if (text.length < 3) { setSuggs([]); return; }
    setSearching(true);
    schTimer.current = setTimeout(async () => {
      const r = await searchNom(text);
      setSuggs(r);
      setSearching(false);
    }, 500);
  };

  const pickSugg = (item: any) => {
    Keyboard.dismiss(); setSuggs([]);
    const lat = parseFloat(item.lat), lng = parseFloat(item.lon);
    setCoords({ lat, lng });
    setAddress(item.display_name);
    setQuery(item.display_name);
    pushToMap(lat, lng);
  };

  /* ─ CONFIRM → save + close → header updates ─ */
  const confirm = () => {
    if (!address || revLoading) return;
    const parts = address.split(',').map((s: string) => s.trim());
    const addr: Address = {
      id:       'loc-' + Date.now(),
      label:    'Selected Location',
      line1:    parts[0] ?? address,
      line2:    parts[1],
      city:     parts[2] ?? 'Chennai',
      state:    parts[3] ?? 'Tamil Nadu',
      pincode:  (parts[4] ?? '').replace(/\D/g, ''),
      lat:      coords.lat,
      lng:      coords.lng,
      isDefault: false,
    };
    setSelectedAddress(addr);           // ← Zustand → header re-renders
    Toast.show({ type: 'success', text1: '📍 Location updated!', text2: addr.line1 });
    onClose();                          // ← modal closes
  };

  if (!visible) return null;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      {/* Overlay */}
      <Animated.View style={[s.overlay, { opacity: overlayOp }]} />

      {/* Sheet */}
      <Animated.View style={[s.sheet, { paddingBottom: insets.bottom + 4, transform: [{ translateY: slideAnim }] }]}>
        {/* Handle */}
        <View style={s.handle} />

        {/* ── Search row ── */}
        <View style={s.searchRow}>
          <View style={s.searchBox}>
            <Text style={s.searchIco}>🔍</Text>
            <TextInput
              style={s.searchInp}
              placeholder="Search area, street, pincode…"
              placeholderTextColor={Colors.gray400}
              value={query}
              onChangeText={handleSearch}
              returnKeyType="search"
            />
            {searching
              ? <ActivityIndicator size="small" color={Colors.primary} style={{ marginRight: 6 }} />
              : query.length > 0
                ? <TouchableOpacity onPress={() => { setQuery(''); setSuggs([]); }}>
                    <Text style={s.clearBtn}>✕</Text>
                  </TouchableOpacity>
                : null
            }
          </View>
          <TouchableOpacity style={s.closeBtn} onPress={onClose} hitSlop={{ top:8,bottom:8,left:8,right:8 }}>
            <Text style={s.closeBtnTxt}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* ── Suggestions ── */}
        {suggs.length > 0 && (
          <View style={s.suggBox}>
            {suggs.map((item) => (
              <TouchableOpacity key={item.place_id} style={s.suggRow} onPress={() => pickSugg(item)}>
                <Text style={s.suggIco}>📍</Text>
                <Text style={s.suggTxt} numberOfLines={2}>{item.display_name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ── Leaflet map (iframe) ── */}
        <View style={s.mapWrap}>
          {createElement('iframe', {
            key: visible ? 'open' : 'closed',       // remount when opened
            ref: (el: any) => { iframeRef.current = el; },
            srcDoc: buildLeafletHTML(coords.lat, coords.lng),
            style: {
              width: '100%', height: '100%',
              border: 'none', display: 'block',
            },
          } as any)}

          {/* Loading skeleton while Leaflet boots */}
          {!mapReady && (
            <View style={s.mapSkeleton}>
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text style={s.mapSkeletonTxt}>Loading map…</Text>
            </View>
          )}

          {/* Reverse-geocode pill */}
          {revLoading && (
            <View style={s.revPill}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={s.revPillTxt}>Fetching address…</Text>
            </View>
          )}

          {/* 🎯 GPS FAB */}
          <TouchableOpacity
            style={s.gpsFab}
            onPress={() => detectGPS(false)}
            disabled={gpsLoading}
            activeOpacity={0.85}
          >
            {gpsLoading
              ? <ActivityIndicator size="small" color={Colors.primary} />
              : <Text style={s.gpsFabIco}>🎯</Text>
            }
          </TouchableOpacity>
        </View>

        {/* Error bar */}
        {errMsg !== '' && (
          <View style={s.errBar}>
            <Text style={s.errTxt}>⚠️  {errMsg}</Text>
          </View>
        )}

        {/* ── Address + Confirm ── */}
        <View style={s.addrCard}>
          <View style={s.addrRow}>
            <View style={s.addrCircle}>
              <Text style={s.addrCircleIco}>📍</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.addrLabel}>Delivering to</Text>
              {revLoading
                ? <View style={s.skeleton} />
                : <Text style={s.addrBody} numberOfLines={2}>
                    {address || 'Click on the map to select a location'}
                  </Text>
              }
            </View>
          </View>

          <TouchableOpacity
            style={[s.confirmBtn, (!address || revLoading) && s.confirmOff]}
            onPress={confirm}
            disabled={!address || revLoading}
            activeOpacity={0.87}
          >
            <Text style={s.confirmTxt}>✓  CONFIRM LOCATION</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
};

/* ════════════════════════════════════════════════════════════════════════
   NATIVE MAP PICKER  (react-native-maps)
════════════════════════════════════════════════════════════════════════ */
const NativeMapPicker: React.FC<Props> = ({ visible, onClose }) => {
  const insets = useSafeAreaInsets();
  const { setSelectedAddress } = useLocationStore();

  const [region, setRegion] = useState({
    latitude: 13.0827, longitude: 80.2707,
    latitudeDelta: 0.01, longitudeDelta: 0.01,
  });
  const [address,   setAddress]   = useState('');
  const [query,     setQuery]     = useState('');
  const [suggs,     setSuggs]     = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [revLoad,   setRevLoad]   = useState(false);
  const [gpsLoad,   setGpsLoad]   = useState(false);
  const [permDenied,setPermDenied]= useState(false);

  const slideAnim  = useRef(new Animated.Value(SH)).current;
  const overlayOp  = useRef(new Animated.Value(0)).current;
  const pinBounce  = useRef(new Animated.Value(0)).current;
  const mapRef     = useRef<any>(null);
  const revTimer   = useRef<any>(null);
  const schTimer   = useRef<any>(null);

  useEffect(() => {
    if (visible) {
      setQuery(''); setSuggs([]); setPermDenied(false); setAddress('');
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
        Animated.timing(overlayOp, { toValue: 1, duration: 240, useNativeDriver: true }),
      ]).start(() => detectGPS());
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: SH, duration: 270, useNativeDriver: true }),
        Animated.timing(overlayOp, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  const bounce = useCallback(() => {
    pinBounce.setValue(-10);
    Animated.spring(pinBounce, { toValue: 0, useNativeDriver: true, tension: 130, friction: 8 }).start();
  }, [pinBounce]);

  const fetchAddress = useCallback((lat: number, lng: number) => {
    if (revTimer.current) clearTimeout(revTimer.current);
    setRevLoad(true);
    revTimer.current = setTimeout(async () => {
      const a = await revGeo(lat, lng);
      setAddress(a); setQuery(a);
      setRevLoad(false); bounce();
    }, 600);
  }, [bounce]);

  const detectGPS = async () => {
    setGpsLoad(true); setPermDenied(false);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { setPermDenied(true); setGpsLoad(false); return; }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = pos.coords;
      const nr = { latitude, longitude, latitudeDelta: 0.006, longitudeDelta: 0.006 };
      setRegion(nr);
      mapRef.current?.animateToRegion(nr, 800);
      fetchAddress(latitude, longitude);
    } catch {}
    finally { setGpsLoad(false); }
  };

  const onRegionChangeComplete = (r: typeof region) => {
    setRegion(r);
    fetchAddress(r.latitude, r.longitude);
  };

  const handleSearch = (text: string) => {
    setQuery(text);
    if (schTimer.current) clearTimeout(schTimer.current);
    if (text.length < 3) { setSuggs([]); return; }
    setSearching(true);
    schTimer.current = setTimeout(async () => {
      const r = await searchNom(text);
      setSuggs(r); setSearching(false);
    }, 500);
  };

  const pickSugg = (item: any) => {
    Keyboard.dismiss(); setSuggs([]);
    const lat = parseFloat(item.lat), lng = parseFloat(item.lon);
    setAddress(item.display_name); setQuery(item.display_name);
    const nr = { latitude: lat, longitude: lng, latitudeDelta: 0.006, longitudeDelta: 0.006 };
    setRegion(nr);
    mapRef.current?.animateToRegion(nr, 700);
    bounce();
  };

  /* ─ CONFIRM → Zustand → close ─ */
  const confirm = () => {
    if (!address || revLoad) return;
    const parts = address.split(',').map((s: string) => s.trim());
    const addr: Address = {
      id:       'loc-' + Date.now(),
      label:    'Selected Location',
      line1:    parts[0] ?? address,
      line2:    parts[1],
      city:     parts[2] ?? 'Chennai',
      state:    parts[3] ?? 'Tamil Nadu',
      pincode:  (parts[4] ?? '').replace(/\D/g, ''),
      lat:      region.latitude,
      lng:      region.longitude,
      isDefault: false,
    };
    setSelectedAddress(addr);
    Toast.show({ type: 'success', text1: '📍 Location updated!', text2: addr.line1 });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <StatusBar backgroundColor="rgba(0,0,0,0.55)" barStyle="light-content" />
      <Animated.View style={[s.overlay, { opacity: overlayOp }]} />

      <Animated.View style={[s.sheet, { paddingBottom: insets.bottom, transform: [{ translateY: slideAnim }] }]}>
        <View style={s.handle} />

        {/* Search */}
        <View style={s.searchRow}>
          <View style={s.searchBox}>
            <Text style={s.searchIco}>🔍</Text>
            <TextInput
              style={s.searchInp}
              placeholder="Search area, street, pincode…"
              placeholderTextColor={Colors.gray400}
              value={query}
              onChangeText={handleSearch}
              returnKeyType="search"
            />
            {searching
              ? <ActivityIndicator size="small" color={Colors.primary} style={{ marginRight: 6 }} />
              : query.length > 0
                ? <TouchableOpacity onPress={() => { setQuery(''); setSuggs([]); }}>
                    <Text style={s.clearBtn}>✕</Text>
                  </TouchableOpacity>
                : null
            }
          </View>
          <TouchableOpacity style={s.closeBtn} onPress={onClose}>
            <Text style={s.closeBtnTxt}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Suggestions */}
        {suggs.length > 0 && (
          <View style={s.suggBox}>
            <FlatList
              data={suggs}
              keyExtractor={(i) => String(i.place_id)}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity style={s.suggRow} onPress={() => pickSugg(item)}>
                  <Text style={s.suggIco}>📍</Text>
                  <Text style={s.suggTxt} numberOfLines={2}>{item.display_name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        {/* Map */}
        <View style={s.mapWrap}>
          {MapView && (
            <MapView
              ref={mapRef}
              style={StyleSheet.absoluteFillObject}
              initialRegion={region}
              onRegionChangeComplete={onRegionChangeComplete}
              showsUserLocation
              showsMyLocationButton={false}
              showsCompass={false}
              toolbarEnabled={false}
            />
          )}

          {/* Fixed center pin */}
          <View style={s.centerPin} pointerEvents="none">
            <Animated.View style={{ transform: [{ translateY: pinBounce }] }}>
              <Text style={s.pinEmoji}>📍</Text>
            </Animated.View>
            <View style={s.pinShadow} />
          </View>

          {revLoad && (
            <View style={s.revPill}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={s.revPillTxt}>Locating…</Text>
            </View>
          )}

          <TouchableOpacity style={s.gpsFab} onPress={detectGPS} disabled={gpsLoad} activeOpacity={0.85}>
            {gpsLoad
              ? <ActivityIndicator size="small" color={Colors.primary} />
              : <Text style={s.gpsFabIco}>🎯</Text>}
          </TouchableOpacity>
        </View>

        {permDenied && (
          <View style={s.errBar}>
            <Text style={s.errTxt}>📵  Permission denied — drag map to select</Text>
          </View>
        )}

        {/* Address + Confirm */}
        <View style={s.addrCard}>
          <View style={s.addrRow}>
            <View style={s.addrCircle}>
              <Text style={s.addrCircleIco}>📍</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.addrLabel}>Delivering to</Text>
              {revLoad
                ? <View style={s.skeleton} />
                : <Text style={s.addrBody} numberOfLines={2}>
                    {address || 'Drag the map to select location'}
                  </Text>
              }
            </View>
          </View>

          <TouchableOpacity
            style={[s.confirmBtn, (!address || revLoad) && s.confirmOff]}
            onPress={confirm}
            disabled={!address || revLoad}
            activeOpacity={0.87}
          >
            <Text style={s.confirmTxt}>✓  CONFIRM LOCATION</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
};

/* ── Styles ─────────────────────────────────────────────────────────── */
const s = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.58)' },

  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    overflow: 'hidden', maxHeight: SH * 0.94,
    ...Shadow.lg,
  },
  handle: {
    width: 44, height: 4, borderRadius: 2,
    backgroundColor: Colors.gray200,
    alignSelf: 'center', marginTop: 10, marginBottom: 12,
  },

  /* Search */
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, gap: 8, marginBottom: 8,
  },
  searchBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.gray100, borderRadius: BorderRadius.full,
    paddingHorizontal: 12, paddingVertical: 9,
    borderWidth: 1, borderColor: Colors.gray200, gap: 8,
  },
  searchIco: { fontSize: 14 },
  searchInp: {
    flex: 1, fontFamily: 'Nunito_400Regular',
    fontSize: 13, color: Colors.gray800, padding: 0,
  },
  clearBtn: { fontSize: 13, color: Colors.gray400, paddingHorizontal: 4 },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.gray100, alignItems: 'center', justifyContent: 'center',
  },
  closeBtnTxt: { fontFamily: 'Nunito_600SemiBold', fontSize: 13, color: Colors.gray600 },

  /* Suggestions */
  suggBox: {
    marginHorizontal: 14, backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl, borderWidth: 1, borderColor: Colors.border,
    maxHeight: 200, marginBottom: 6, overflow: 'hidden', ...Shadow.md,
  },
  suggRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    padding: 12, gap: 10,
    borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  suggIco: { fontSize: 13, marginTop: 1 },
  suggTxt: {
    flex: 1, fontFamily: 'Nunito_400Regular',
    fontSize: 12, color: Colors.gray700, lineHeight: 17,
  },

  /* Map */
  mapWrap: { height: SH * 0.42, backgroundColor: '#dde8f0', position: 'relative' },
  mapSkeleton: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#e8f4fd',
    alignItems: 'center', justifyContent: 'center', gap: 12,
    zIndex: 10,
  },
  mapSkeletonTxt: { fontFamily: 'Nunito_500Medium', fontSize: 13, color: Colors.primary },

  /* Fixed center pin (native) */
  centerPin: {
    position: 'absolute', top: '50%', left: '50%',
    marginLeft: -14, marginTop: -32, alignItems: 'center',
  },
  pinEmoji: {
    fontSize: 28,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  pinShadow: {
    width: 10, height: 4, borderRadius: 5,
    backgroundColor: 'rgba(0,0,0,0.18)', marginTop: -1,
  },

  /* Reverse geocode pill */
  revPill: {
    position: 'absolute', top: 10, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: 14, paddingVertical: 7,
    ...Shadow.sm,
  },
  revPillTxt: { fontFamily: 'Nunito_500Medium', fontSize: 11, color: Colors.gray700 },

  /* GPS FAB */
  gpsFab: {
    position: 'absolute', bottom: 14, right: 14,
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: Colors.white,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.lg, borderWidth: 1, borderColor: Colors.border,
  },
  gpsFabIco: { fontSize: 20 },

  /* Error */
  errBar: {
    backgroundColor: '#FFF8E1', paddingHorizontal: 16, paddingVertical: 9,
    borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#FFE082',
  },
  errTxt: { fontFamily: 'Nunito_400Regular', fontSize: 11, color: '#7B5800' },

  /* Address card */
  addrCard: {
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8,
    backgroundColor: Colors.white,
    borderTopWidth: 1, borderTopColor: Colors.border, gap: 12,
  },
  addrRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  addrCircle: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  addrCircleIco: { fontSize: 16 },
  addrLabel: { fontFamily: 'Nunito_600SemiBold', fontSize: 13, color: Colors.gray800 },
  addrBody: {
    fontFamily: 'Nunito_400Regular', fontSize: 12,
    color: Colors.gray500, marginTop: 2, lineHeight: 17,
  },
  skeleton: {
    height: 10, width: '75%', backgroundColor: Colors.gray200,
    borderRadius: 5, marginTop: 6,
  },

  /* Confirm button */
  confirmBtn: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.full,
    paddingVertical: 15, alignItems: 'center', ...Shadow.md,
  },
  confirmOff: { backgroundColor: Colors.gray300 },
  confirmTxt: {
    fontFamily: 'CormorantGaramond_700Bold', fontSize: 14,
    color: Colors.white, letterSpacing: 0.5,
  },
});
