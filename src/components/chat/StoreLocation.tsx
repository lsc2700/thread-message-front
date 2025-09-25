import React, { useEffect } from 'react';

interface StoreLocationProps {
  storeName: string | undefined;
  storeAddr: string | undefined;
  storeTel: string | undefined;
}

declare global {
  interface Window {
    kakao: any;
  }
}

declare const kakao: any;

const StoreLocation = ({ storeName, storeAddr, storeTel }: StoreLocationProps) => {
  useEffect(() => {
    if (window.kakao && window.kakao.maps) {
      kakao.maps.load(() => {
        const container = document.getElementById('myMap');
        const options = {
          center: new kakao.maps.LatLng(35.12, 129.1),
          level: 3,
        };
        const map = new kakao.maps.Map(container, options);
        const geocoder = new kakao.maps.services.Geocoder();

        geocoder.addressSearch(storeAddr, function (result: any, status: any) {
          if (status === kakao.maps.services.Status.OK) {
            const coords = new kakao.maps.LatLng(result[0].y, result[0].x);
            const marker = new kakao.maps.Marker({
              map: map,
              position: coords,
            });

            const content = `
              <div class="wrap">
                <div class="info">
                  <div class="title">
                    ${storeName}
                    <div class="close" title="닫기"></div>
                  </div>
                  <div class="body">
                    <div class="desc">
                      <div class="ellipsis">${storeAddr}</div>
                      <div class="jibun ellipsis">(지번) ${result[0].address.address_name}</div>
                    </div>
                  </div>
                </div>
              </div>
            `;
            // <div class="jibun ellipsis">(TEL) ${storeTel}</div>
            // <div class="ellipsis">${result[0].road_address.address_name}</div>

            const overlay = new kakao.maps.CustomOverlay({
              content: content,
              map: map,
              position: marker.getPosition(),
            });

            // 커스텀 오버레이 닫기 함수
            const closeOverlay = () => {
              overlay.setMap(null);
            };

            map.setCenter(coords);
          }
        });
      });
    } else {
      console.error('Kakao Maps API가 로드되지 않았습니다.');
    }
  }, []);

  return (
    <div className={`location_container`}>
      <div
        id="myMap"
        style={{
          width: '100%',
          height: '100%',
          // marginTop: userDevice === 'kiosk' ? '1.5rem' : '1.5rem',
        }}
      ></div>
    </div>
  );
};

export default StoreLocation;
