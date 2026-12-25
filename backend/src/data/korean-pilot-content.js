const vocab = [
 ['저','jeo','tôi','đại từ','Dùng để tự xưng. Khi làm chủ đề câu, thường nói 저는.','저는 학생이에요.','Tôi là học sinh/sinh viên.'],
 ['이름','ireum','tên','danh từ','Danh từ chỉ tên của người.','이름이 뭐예요?','Tên bạn là gì?'],
 ['학생','haksaeng','học sinh; sinh viên','danh từ','Danh từ chỉ người học ở trường.','저는 학생이에요.','Tôi là học sinh/sinh viên.'],
 ['선생님','seonsaengnim','giáo viên; thầy/cô','danh từ','Cách gọi lịch sự dành cho giáo viên.','저는 선생님이에요.','Tôi là giáo viên.'],
 ['회사원','hoesawon','nhân viên công ty','danh từ','Danh từ chỉ người làm việc tại công ty.','저는 회사원이에요.','Tôi là nhân viên công ty.'],
 ['의사','uisa','bác sĩ','danh từ','Danh từ chỉ nghề bác sĩ.','저는 의사예요.','Tôi là bác sĩ.'],
 ['한국','hanguk','Hàn Quốc','danh từ','Tên quốc gia Hàn Quốc.','저는 한국 사람이에요.','Tôi là người Hàn Quốc.'],
 ['베트남','beteunam','Việt Nam','danh từ','Tên quốc gia Việt Nam.','저는 베트남 사람이에요.','Tôi là người Việt Nam.'],
 ['사람','saram','người','danh từ','Kết hợp với tên nước để nói về quốc tịch/xuất thân.','저는 베트남 사람이에요.','Tôi là người Việt Nam.'],
 ['친구','chingu','bạn','danh từ','Danh từ chỉ bạn bè.','민수는 제 친구예요.','Minsu là bạn của tôi.'],
 ['학교','hakgyo','trường học','danh từ','Nơi học tập.','저는 학교에 다녀요.','Tôi đi học ở trường.'],
 ['회사','hoesa','công ty','danh từ','Nơi làm việc của nhân viên công ty.','친구는 회사에 다녀요.','Bạn tôi làm việc ở công ty.'],
 ['대학생','daehaksaeng','sinh viên đại học','danh từ','Người đang học tại trường đại học.','저는 대학생이에요.','Tôi là sinh viên đại học.'],
 ['요리사','yorisa','đầu bếp','danh từ','Danh từ chỉ nghề nấu ăn.','제 친구는 요리사예요.','Bạn tôi là đầu bếp.'],
 ['간호사','ganhosa','y tá','danh từ','Danh từ chỉ nghề điều dưỡng.','수진 씨는 간호사예요.','Su-jin là y tá.'],
 ['만나다','mannada','gặp','động từ','Động từ thường dùng khi làm quen.','만나서 반가워요.','Rất vui được gặp bạn.'],
 ['소개하다','sogaehada','giới thiệu','động từ','Dùng khi giới thiệu bản thân hoặc người khác.','친구를 소개해요.','Tôi giới thiệu bạn mình.'],
 ['살다','salda','sống','động từ','Dùng để nói nơi sinh sống.','저는 베트남에 살아요.','Tôi sống ở Việt Nam.'],
 ['반갑다','bangapda','vui; mừng (khi gặp)','tính từ','Trong lời chào thường dùng dạng 반가워요.','만나서 반가워요.','Rất vui được gặp bạn.'],
 ['안녕하세요','annyeonghaseyo','xin chào','lời chào','Lời chào lịch sự dùng được nhiều thời điểm trong ngày.','안녕하세요. 저는 린이에요.','Xin chào. Tôi là Lin.'],
 ['처음 뵙겠습니다','cheoeum boepgetseumnida','lần đầu được gặp','lời chào','Lời chào trang trọng khi gặp lần đầu.','처음 뵙겠습니다. 저는 준호예요.','Lần đầu được gặp bạn. Tôi là Junho.'],
 ['잘 부탁드립니다','jal butakdeurimnida','mong được giúp đỡ; mong được chỉ bảo','cụm từ','Lời nói lịch sự khi bắt đầu làm quen hoặc hợp tác.','잘 부탁드립니다.','Mong được bạn giúp đỡ.'],
 ['어디','eodi','ở đâu','từ để hỏi','Dùng để hỏi địa điểm.','어디에 살아요?','Bạn sống ở đâu?'],
 ['무엇','mueot','cái gì','từ để hỏi','Dạng lịch sự rút gọn 뭐 thường gặp trong hội thoại.','이름이 뭐예요?','Tên bạn là gì?'],
 ['나라','nara','đất nước','danh từ','Dùng trong câu hỏi về nước xuất thân.','어느 나라 사람이에요?','Bạn là người nước nào?'],
].map(([korean,romanization,meaning,part_of_speech,usage,example,example_meaning],index)=>({
 kind:'vocabulary',position:index+1,data:{korean,romanization,meaning,part_of_speech,usage,example,example_meaning,group:'Giới thiệu',topic:'Bản thân và làm quen',difficulty:'beginner'}
}));

const supplementaryVocabulary=[
 ['국적','gungjeok','quốc tịch','danh từ','Danh từ chỉ quốc tịch.','국적이 어디예요?','Quốc tịch của bạn là gì?'],
 ['고향','gohyang','quê hương','danh từ','Dùng khi giới thiệu quê quán.','제 고향은 하노이예요.','Quê tôi là Hà Nội.'],
 ['직업','jigeop','nghề nghiệp','danh từ','Dùng để hỏi hoặc nói về nghề.','직업이 뭐예요?','Nghề nghiệp của bạn là gì?'],
 ['성함','seongham','quý danh; tên (kính ngữ)','danh từ','Cách hỏi tên trang trọng hơn 이름.','성함이 어떻게 되세요?','Quý danh của bạn là gì?'],
 ['씨','ssi','anh/chị (hậu tố xưng hô)','hậu tố','Đặt sau tên riêng trong cách gọi lịch sự thông thường.','민수 씨는 학생이에요.','Anh Minsu là học sinh/sinh viên.'],
 ['우리','uri','chúng tôi; chúng ta; của chúng tôi','đại từ','Thường dùng để nói về nhóm hoặc người thân thuộc.','우리는 친구예요.','Chúng tôi là bạn.'],
 ['누구','nugu','ai','từ để hỏi','Dùng để hỏi về người.','저 사람은 누구예요?','Người kia là ai?'],
 ['몇','myeot','mấy; bao nhiêu','từ để hỏi','Đứng trước danh từ/đơn vị để hỏi số lượng hoặc tuổi.','몇 살이에요?','Bạn bao nhiêu tuổi?'],
 ['어느','eoneu','nào','từ để hỏi','Đứng trước danh từ để hỏi lựa chọn cụ thể.','어느 나라 사람이에요?','Bạn là người nước nào?'],
 ['한국어','hangugeo','tiếng Hàn','danh từ','Tên ngôn ngữ Hàn Quốc.','한국어를 배워요.','Tôi học tiếng Hàn.'],
 ['베트남어','beteunameo','tiếng Việt','danh từ','Tên ngôn ngữ Việt Nam.','저는 베트남어를 해요.','Tôi nói tiếng Việt.'],
 ['영어','yeongeo','tiếng Anh','danh từ','Tên ngôn ngữ tiếng Anh.','영어도 공부해요.','Tôi cũng học tiếng Anh.'],
 ['일본','ilbon','Nhật Bản','danh từ','Tên quốc gia Nhật Bản.','일본 사람이에요.','(Tôi) là người Nhật Bản.'],
 ['중국','jungguk','Trung Quốc','danh từ','Tên quốc gia Trung Quốc.','중국 사람이에요.','(Tôi) là người Trung Quốc.'],
 ['미국','miguk','Mỹ','danh từ','Tên quốc gia Hoa Kỳ.','미국 사람이에요.','(Tôi) là người Mỹ.'],
 ['이름표','ireumpyo','thẻ tên','danh từ','Thẻ ghi tên, thường dùng trong lớp hoặc nơi làm việc.','이름표에 이름을 써요.','Tôi viết tên lên thẻ tên.'],
 ['가족','gajok','gia đình','danh từ','Danh từ chỉ gia đình.','우리 가족은 네 명이에요.','Gia đình tôi có bốn người.'],
 ['동생','dongsaeng','em (trai/gái)','danh từ','Từ gọi em nhỏ tuổi hơn mình.','동생이 있어요.','Tôi có em.'],
 ['선배','seonbae','tiền bối; người đi trước','danh từ','Cách gọi người học/làm trước mình.','선배를 만나요.','Tôi gặp tiền bối.'],
 ['후배','hubae','hậu bối; người vào sau','danh từ','Cách gọi người học/làm sau mình.','후배를 소개해요.','Tôi giới thiệu hậu bối.']
].map(([korean,romanization,meaning,part_of_speech,usage,example,example_meaning],index)=>({
 kind:'vocabulary',position:vocab.length+index+1,data:{korean,romanization,meaning,part_of_speech,usage,example,example_meaning,group:'Từ bổ sung',topic:'Bản thân và làm quen',difficulty:'beginner'}
}));

const grammar = [
 {title:'Nêu chủ đề với 은/는',text:'은 đứng sau danh từ kết thúc bằng phụ âm; 는 đứng sau danh từ kết thúc bằng nguyên âm. Tiểu từ này đánh dấu chủ đề đang được nói đến.',examples:['저는 학생이에요.','이름은 린이에요.'],translation:'Tôi là học sinh/sinh viên. · Tên tôi là Lin.'},
 {title:'Nói “là” với 이에요/예요',text:'이에요 dùng sau danh từ kết thúc bằng phụ âm; 예요 dùng sau danh từ kết thúc bằng nguyên âm.',examples:['학생이에요.','의사예요.'],translation:'(Tôi) là học sinh/sinh viên. · (Tôi) là bác sĩ.'},
 {title:'Phủ định danh từ với 아니에요',text:'아니에요 diễn đạt “không phải”. Mẫu cơ bản: danh từ + 이/가 아니에요.',examples:['저는 한국 사람이 아니에요.','저는 의사가 아니에요.'],translation:'Tôi không phải người Hàn Quốc. · Tôi không phải bác sĩ.'},
 {title:'Hỏi tên và quốc tịch',text:'이름이 뭐예요? hỏi tên. 어느 나라 사람이에요? hỏi một người là người nước nào.',examples:['이름이 뭐예요?','어느 나라 사람이에요?'],translation:'Tên bạn là gì? · Bạn là người nước nào?'}
].map((data,index)=>({kind:'grammar',position:index+1,data:{...data,level:'beginner',difficulty:'easy',topic:'Giới thiệu'}}));

const dialogue = [
 {title:'Lần đầu làm quen ở lớp',text:'가: 안녕하세요? 저는 린이에요.\n나: 안녕하세요? 저는 민수예요.\n가: 베트남 사람이에요. 만나서 반가워요.\n나: 저도 반가워요. 잘 부탁드립니다.',translation:'A: Xin chào. Tôi là Lin.\nB: Xin chào. Tôi là Minsu.\nA: Tôi là người Việt Nam. Rất vui được gặp bạn.\nB: Tôi cũng vui được gặp bạn. Mong được bạn giúp đỡ.'},
 {title:'Hỏi tên và nghề nghiệp',text:'가: 이름이 뭐예요?\n나: 저는 수진이에요.\n가: 직업이 뭐예요?\n나: 저는 선생님이에요. 준호 씨는요?\n가: 저는 회사원이에요.',translation:'A: Tên bạn là gì?\nB: Tôi là Su-jin.\nA: Nghề nghiệp của bạn là gì?\nB: Tôi là giáo viên. Còn Junho thì sao?\nA: Tôi là nhân viên công ty.'}
].map((data,index)=>({kind:'dialogue',position:index+1,data:{...data,topic:'Làm quen',difficulty:'beginner'}}));

const reading = [
 {title:'Giới thiệu về Lin',text:'안녕하세요. 저는 린이에요. 베트남 사람이에요. 하노이에 살아요. 대학생이에요. 만나서 반가워요.',translation:'Xin chào. Tôi là Lin. Tôi là người Việt Nam. Tôi sống ở Hà Nội. Tôi là sinh viên đại học. Rất vui được gặp bạn.'},
 {title:'Bạn mới ở lớp',text:'저는 민수예요. 한국 사람이에요. 학생이에요. 제 친구 린은 베트남 사람이에요. 린은 대학생이에요.',translation:'Tôi là Minsu. Tôi là người Hàn Quốc. Tôi là học sinh/sinh viên. Bạn Lin của tôi là người Việt Nam. Lin là sinh viên đại học.'}
].map((data,index)=>({kind:'reading',position:index+1,data:{...data,topic:'Giới thiệu',difficulty:'beginner'}}));
reading.push({kind:'reading',position:reading.length+1,data:{title:'Văn hóa lời chào khi làm quen',section:'culture',text:'한국에서는 처음 만났을 때 “안녕하세요?”라고 인사해요. 이름과 직업을 소개하고, 마지막에 “잘 부탁드립니다.”라고 말할 수 있어요.',translation:'Ở Hàn Quốc, khi gặp lần đầu, mọi người chào “안녕하세요?”. Họ có thể giới thiệu tên và nghề nghiệp rồi nói “잘 부탁드립니다.” ở cuối lời chào.',topic:'Văn hóa giao tiếp',difficulty:'beginner'}});

const writing = [{kind:'writing',position:1,data:{title:'Viết lời tự giới thiệu',prompt:'Viết 3–5 câu bằng tiếng Hàn: chào hỏi, nêu tên, quốc tịch và nghề nghiệp hoặc tình trạng học tập.',rubric:[{criterion:'Có lời chào phù hợp',points:20},{criterion:'Giới thiệu tên rõ ràng',points:25},{criterion:'Nêu quốc tịch hoặc nơi sống',points:25},{criterion:'Dùng đúng 은/는 và 이에요/예요',points:30}],topic:'Giới thiệu',difficulty:'beginner'}}];

export const koreanLessonOneContent=[...vocab,...supplementaryVocabulary,...grammar,...dialogue,...reading,...writing];
