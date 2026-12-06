export type Kind =
  | "keys"
  | "word"
  | "sentence"
  | "poem"
  | "prose"
  | "proverb"
  | "story"
  | "dictation";

export type Lesson = {
  id: string;
  kind: Kind;
  title: string;
  text: string;
  level: number;
  ageMin: number;
  ageMax: number;
  topic: string;
  source: string;
  meaning?: string;
  question?: string;
  answers?: string[];
  correct?: number;
};

const original = "Nội dung sáng tác cho Bé Vui Gõ Chữ.";
const provided = "Nội dung mẫu do người tạo thư viện cung cấp.";
const keyboard: Array<[string, string]> = [
  ["Làm quen hàng phím cơ sở", "a s d f j k l ;"],
  ["Hai phím có gờ", "f j f j ff jj fj jf"],
  ["Bàn tay trái", "a s d f g fa da sa"],
  ["Bàn tay phải", "j k l ; h ha la"],
  ["Làm quen hàng phím trên", "q w e r t y u i o p"],
  ["Làm quen hàng phím dưới", "z x c v b n m , . /"],
  ["Năm chữ số đầu", "0 1 2 3 4 04 12 23"],
  ["Năm chữ số tiếp theo", "5 6 7 8 9 56 78 89"],
  ["Viết hoa tên bạn", "An Ba Chi Nam Mai Lan"],
  ["Cặp chữ hoa và thường", "Aa Bb Cc Dd Ee Gg Hh"],
  ["Dấu câu quanh em", "a, b. c? d! e: f;"],
  ["Hai bàn tay phối hợp", "la la ha ha mi mi do do"],
  ["Từng chữ cái một", "a b c d e g h i k l m n o p q r s t u v x y"],
];

const wordGroups: Array<[string, string[]]> = [
  [
    "Gia đình",
    [
      "ba",
      "mẹ",
      "ông",
      "bà",
      "cha",
      "em bé",
      "anh trai",
      "chị gái",
      "gia đình",
      "đoàn tụ",
    ],
  ],
  [
    "Trường lớp",
    [
      "bút",
      "vở",
      "bảng",
      "bàn",
      "ghế",
      "cục tẩy",
      "thước kẻ",
      "hộp bút",
      "lớp học",
      "thư viện",
    ],
  ],
  [
    "Thiên nhiên",
    [
      "mây",
      "gió",
      "mưa",
      "nắng",
      "sương",
      "cầu vồng",
      "ánh trăng",
      "bầu trời",
      "giọt nước",
      "ngọn đồi",
    ],
  ],
  [
    "Động vật",
    [
      "gà",
      "cá",
      "voi",
      "nai",
      "ong",
      "chim sẻ",
      "thỏ nâu",
      "rùa con",
      "bướm vàng",
      "chuồn chuồn",
    ],
  ],
  [
    "Cây cối",
    [
      "tre",
      "sen",
      "cam",
      "me",
      "dâu",
      "mầm non",
      "lá bàng",
      "bông cúc",
      "rễ cây",
      "chùm nho",
    ],
  ],
  [
    "Quê hương",
    [
      "làng",
      "phố",
      "quê",
      "đò",
      "sông",
      "cánh đồng",
      "bến nước",
      "con ngõ",
      "mái ngói",
      "vườn cau",
    ],
  ],
  [
    "Tình bạn",
    [
      "bạn",
      "vui",
      "chơi",
      "chào",
      "cười",
      "nắm tay",
      "chia sẻ",
      "lắng nghe",
      "kết bạn",
      "giúp đỡ",
    ],
  ],
  [
    "Màu sắc",
    [
      "đỏ",
      "xanh",
      "vàng",
      "cam nhạt",
      "trắng",
      "tím biếc",
      "hồng phấn",
      "nâu đất",
      "xanh ngọc",
      "vàng chanh",
    ],
  ],
  [
    "Sinh hoạt",
    [
      "ăn",
      "đi",
      "đọc",
      "gấp",
      "quét",
      "rửa tay",
      "tưới rau",
      "xếp sách",
      "lau bàn",
      "dọn nhà",
    ],
  ],
  [
    "Âm thanh",
    [
      "ca",
      "hát",
      "đàn",
      "sáo",
      "trống",
      "ríu rít",
      "róc rách",
      "vi vu",
      "leng keng",
      "líu lo",
    ],
  ],
];

const sentenceGroups: Array<[string, string[]]> = [
  [
    "Gia đình",
    [
      "Bà nhặt lá chanh bỏ vào giỏ.",
      "Mẹ phơi chiếc khăn ngoài hiên.",
      "Ba kể chuyện bằng giọng trầm ấm.",
      "Em mang dép ra cửa đón ông.",
      "Cả nhà ngồi nghe mưa rơi.",
      "Chị gấp cho em một chiếc thuyền.",
      "Ông chỉ bé cách vun gốc cây.",
      "Trên bàn có hai cốc nước mát.",
      "Mùi cơm mới lan khắp căn bếp.",
      "Bức tranh của bé nằm cạnh ảnh gia đình.",
    ],
  ],
  [
    "Trường lớp",
    [
      "Hộp phấn nằm ngay ngắn trên bàn.",
      "Sáng nay, sân trường đầy nắng.",
      "Tiếng trống gọi cả lớp vào học.",
      "Cô viết tên từng bạn lên bảng.",
      "Chi mở vở ở trang còn trắng.",
      "Các bạn cùng chăm bồn hoa nhỏ.",
      "Một chiếc lá nằm giữa hai trang sách.",
      "Nét chữ đầu tiên hơi nghiêng sang trái.",
      "Lan cho bạn mượn cây thước.",
      "Tổ em xếp ghế thành vòng tròn.",
    ],
  ],
  [
    "Tình bạn",
    [
      "Hai bạn cùng nhảy qua vạch phấn.",
      "Minh nhường bạn chiếc xích đu.",
      "Mai nhớ tên chú mèo của Hà.",
      "Một lời chào làm Nam mỉm cười.",
      "Em rủ bạn mới chơi chuyền bóng.",
      "Bé đợi bạn buộc lại dây giày.",
      "Mỗi bạn vẽ một cánh hoa.",
      "Cả nhóm chuyền nhau hộp màu.",
      "An lắng nghe khi Bình đang nói.",
      "Đôi bạn cất những viên sỏi vào hộp.",
    ],
  ],
  [
    "Cây cối",
    [
      "Chồi non hé mở sau cơn mưa.",
      "Gốc bàng có một vòng rêu xanh.",
      "Quả ổi tròn nằm giữa hai chiếc lá.",
      "Luống rau mướt mắt dưới nắng mai.",
      "Gió khẽ lay chùm hoa trước ngõ.",
      "Lá sen hứng một hạt mưa tròn.",
      "Bé nhặt quả me rơi dưới gốc.",
      "Giàn mướp in bóng lên tường.",
      "Cánh hoa xoan tím đầy lối nhỏ.",
      "Dây bầu men theo hàng rào tre.",
    ],
  ],
  [
    "Động vật",
    [
      "Chú vịt rũ nước trên đôi cánh.",
      "Đàn kiến tha vụn bánh về tổ.",
      "Con sóc ngồi trên một nhánh cây.",
      "Bướm chạm khẽ vào cánh hoa.",
      "Chú mèo ngủ trong chiếc giỏ tre.",
      "Cá quẫy đuôi dưới làn nước mát.",
      "Chim sâu lích chích bên vườn.",
      "Ếch nhỏ ngồi im bên bờ ao.",
      "Đôi tai thỏ nhô lên sau bụi cỏ.",
      "Gà con chạy theo tiếng mẹ gọi.",
    ],
  ],
  [
    "Quê hương",
    [
      "Con đò chầm chậm rời bến.",
      "Chiều xuống, khói bếp bay lên.",
      "Đường làng quanh co qua vườn chuối.",
      "Sóng vỗ nhẹ dưới chân cầu.",
      "Đàn trâu thong thả về qua ngõ.",
      "Bé nghe tiếng rao đầu phố.",
      "Chiếc diều chao trên đồng lúa.",
      "Nước suối mát lạnh bàn chân.",
      "Chợ sớm thơm mùi xôi đỗ.",
      "Núi xa hiện sau màn sương mỏng.",
    ],
  ],
  [
    "Lòng tốt",
    [
      "Em nhặt giúp bà cuộn len rơi.",
      "An để phần bạn một miếng dưa.",
      "Bé cảm ơn người giữ cửa.",
      "Chị dắt em qua vũng nước.",
      "Nam tự nhận mình làm đổ mực.",
      "Mai gọi bạn lấy chiếc mũ quên.",
      "Mỗi người góp một quyển vở mới.",
      "Cả lớp vỗ tay khi bạn hát xong.",
      "Bé nói lời xin lỗi thật khẽ.",
      "Nghe em kể xong, bà ôm em.",
    ],
  ],
  [
    "Bầu trời",
    [
      "Bình minh tô hồng những đám mây.",
      "Trăng non như nét cười mảnh.",
      "Mưa gõ nhịp trên mái hiên.",
      "Mặt trời ló khỏi ngọn dừa.",
      "Bầu trời xanh sau trận mưa rào.",
      "Vì sao đầu tiên vừa thức giấc.",
      "Một áng mây trôi ngang cửa sổ.",
      "Nắng len qua khe lá nhỏ.",
      "Gió đưa mùi rơm vào sân.",
      "Sương mai đậu trên hàng rào.",
    ],
  ],
  [
    "Đọc sách",
    [
      "Bìa sách vẽ một khu rừng nhỏ.",
      "Bé lật từng trang thật nhẹ.",
      "Ông đánh dấu trang bằng sợi chỉ.",
      "Câu chuyện bắt đầu ở ven sông.",
      "Chiếc ghế cạnh cửa dành để đọc.",
      "Bạn thỏ trong sách biết trồng hoa.",
      "Em đoán tên con vật sau tán lá.",
      "Sách nằm gọn trên chiếc kệ thấp.",
      "Bé đọc lại câu mình yêu thích.",
      "Câu cuối làm cả hai bật cười.",
    ],
  ],
  [
    "Khám phá",
    [
      "Viên sỏi trơn nhẵn trong lòng tay.",
      "Bóng cây dài ra khi chiều tới.",
      "Chiếc lá khô nổi trên mặt nước.",
      "Bé đếm sáu chân của con kiến.",
      "Nước chảy thành dòng trên cát.",
      "Bánh xe lăn qua vệt phấn xanh.",
      "Kính lúp làm gân lá hiện rõ.",
      "Chuông nhỏ rung khi gió thổi.",
      "Lông chim chao nhẹ xuống thềm.",
      "Vỏ ốc có những vòng xoắn xinh.",
    ],
  ],
];

// Each row holds a title, theme, four lines separated by /, and a child-friendly interpretation.
const poemRows = `
Chào ngày mới|Thiên nhiên|Nắng vàng hong mái nhà,/Gió đưa hương hoa nhẹ./Chim chuyền trên cành lá,/Chào ngày mới vui ghê.|Buổi sáng có nắng, gió và tiếng chim. Chú ý một chút, bé sẽ thấy nhiều niềm vui quanh nhà.
Chiếc ghế của bà|Gia đình|Bà ngồi bên cửa sổ,/Vá áo giữa vườn thơm./Em ngồi trên ghế nhỏ,/Xâu chỉ giúp bà luôn.|Một việc nhỏ như xâu chỉ cũng là cách em thể hiện tình thương với bà.
Tay ông|Gia đình|Tay ông nhăn như lá,/Gieo đỗ giữa luống mềm./Tay em khum bé quá,/Vẫn vừa một hạt xinh.|Hai bàn tay khác nhau vẫn có thể cùng gieo một hạt giống.
Mẹ về|Gia đình|Có tiếng chân ngoài ngõ,/Mèo thức giấc trên thềm./Mẹ mang về bó cỏ,/Cho chú thỏ nhà em.|Tiếng chân quen thuộc và món quà nhỏ khiến buổi chiều trở nên ấm áp.
Con thuyền giấy|Gia đình|Ba gấp tờ giấy nhỏ,/Thành thuyền có mũi cong./Em thả vào chậu đỏ,/Thấy biển ở trong lòng.|Trò chơi giản dị với ba giúp em tưởng tượng ra cả biển lớn.
Em bé ngủ|Gia đình|Em nằm trong võng nhỏ,/Tay nắm một làn mây./Chị ngồi bên ngọn gió,/Quạt giấc mơ thật đầy.|Chị quạt cho em ngủ. Em bé được chăm sóc bằng những cử chỉ dịu dàng.
Mâm cơm tối|Gia đình|Bát canh còn nghi ngút,/Đĩa rau xanh thật xanh./Mời nhau ngồi đủ mặt,/Cơm thơm khắp mái tranh.|Cả nhà chờ nhau đủ mặt. Bữa cơm ngon hơn khi có người thân quây quần.
Khăn len|Gia đình|Bà đan từng mắt nhỏ,/Sợi xanh quấn sợi vàng./Sáng mai trời trở gió,/Quàng khăn, em đến trường.|Chiếc khăn giữ ấm nhờ sợi len và cả tình cảm bà gửi trong từng mũi đan.
Bảng xanh|Trường lớp|Bảng xanh như tán lá,/Phấn trắng nở thành hoa./Từng dòng cong cong quá,/Theo em bước về nhà.|Nét chữ trên bảng theo em về nhà qua những điều em đã học.
Tiếng trống|Trường lớp|Trống nằm im suốt tối,/Sớm nay gọi vang sân./Từ ngoài sân đầy nắng,/Bạn xa bỗng hóa gần.|Tiếng trống đánh thức sân trường và giúp các bạn cùng bắt đầu buổi học.
Tủ sách nhỏ|Trường lớp|Một ngăn toàn cá biển,/Một ngăn có trăng sao./Em tìm qua mấy quyển,/Cả thế giới đón chào.|Mỗi quyển sách kể về một điều khác nhau, giúp em khám phá những nơi xa.
Cô và nét chữ|Trường lớp|Nét khuyết em còn vụng,/Cô vẽ giữa bàn tay./Em đồ theo đúng hướng,/Chữ như vừa biết bay.|Cô chỉ từng nét để em hiểu cách viết. Tập thong thả rồi tay sẽ quen.
Mầm trong lớp|Trường lớp|Hạt nằm trong bông trắng,/Bên ô cửa lớp mình./Một hôm trời hửng nắng,/Hạt chìa hai lá xinh.|Quan sát hạt mỗi ngày, cả lớp được nhìn thấy cây bắt đầu lớn lên.
Mùi giấy mới|Trường lớp|Đầu năm thơm mùi giấy,/Góc vở còn vuông nguyên./Trang đầu em nắn nót,/Viết tên mình thật xinh.|Trang vở mới đánh dấu một năm học, bắt đầu từ chính cái tên thân thuộc.
Quả bóng đỏ|Tình bạn|Bóng lăn qua chân Tí,/Chạm mũi giày bạn Na./Na cười và đồng ý,/Cả sân cùng tham gia.|Một quả bóng có thể giúp nhiều bạn làm quen và chơi chung.
Bút hai màu|Tình bạn|Tớ mang màu hoa tím,/Bạn có sắc mây hồng./Đổi nhau tô hai nét,/Trời chiều lên mênh mông.|Khi chia sẻ bút màu, hai bạn cùng vẽ được bức tranh nhiều màu hơn.
Hai chiếc ô|Tình bạn|Ô xanh đi bên trái,/Ô vàng ghé bên vai./Hai bạn cười khoan khoái,/Mưa thành bạn đường dài.|Có bạn đồng hành, quãng đường dưới mưa cũng trở nên vui vẻ.
Bạn mới|Tình bạn|Ghế bên còn một chỗ,/Bạn ngồi cùng tớ nha./Tớ chỉ vườn hoa nhỏ,/Bạn kể chuyện trường xa.|Một lời mời thân thiện giúp bạn mới bớt rụt rè.
Chờ bạn|Tình bạn|Dây giày ai vừa tuột,/Em đứng lại bên cầu./Dòng khe còn róc rách,/Hai mình cùng qua sau.|Đợi bạn buộc dây giày là một cách quan tâm rất dễ làm.
Giận hờn|Tình bạn|Gió làm nghiêng tháp cát,/Hai bạn ngỡ tại nhau./Cùng ngồi nghe gió hát,/Lại xây từ nhịp đầu.|Bình tĩnh xem chuyện gì xảy ra giúp hai bạn hiểu nhau và cùng chơi tiếp.
Gương nước|Thiên nhiên|Ao nằm im buổi sớm,/Soi đám mây trắng tròn./Chú cá con vừa chớm,/Mây tan thành sóng con.|Bóng mây lung linh và thay đổi khi cá khuấy động mặt ao.
Hạt sương|Thiên nhiên|Giọt sương trên lá cỏ,/Run run đón nắng hồng./Em nhìn qua giọt nhỏ,/Thấy xanh cả cánh đồng.|Một giọt sương tí xíu cũng phản chiếu được màu sắc rộng lớn quanh nó.
Con ốc nhỏ|Động vật|Ốc mang nhà trên lưng,/Qua một vùng rêu ướt./Đôi râu dò phía trước,/Men theo bờ lá gừng.|Chú ốc di chuyển chậm, để em có thời gian nhìn kỹ chiếc vỏ và đôi râu.
Chiếc lá|Cây cối|Lá rơi không đánh thức,/Chú mèo ngủ dưới hiên./Mèo con vừa trở giấc,/Lá nằm kề một bên.|Chiếc lá đáp xuống rất nhẹ. Bài thơ rủ em quan sát chuyển động êm của mùa.
Chim sâu|Động vật|Chiếc đuôi xanh thoăn thoắt,/Lách qua từng nhành chanh./Sâu nằm trong kẽ lá,/Đâu trốn được mắt nhanh.|Chim sâu tìm thức ăn giữa cành lá và giúp cây bớt sâu.
Mèo đón nắng|Động vật|Mèo nằm trong vệt nắng,/Duỗi bốn chân ra dài./Nắng đi qua bậc cửa,/Mèo dời theo một gang.|Chú mèo thích hơi ấm nên khéo tìm chỗ nắng mới.
Vườn sau mưa|Thiên nhiên|Đất thơm khi mưa tạnh,/Mái hiên còn tí tách./Chậu mầm xanh mở mắt,/Nhìn trời qua giọt trong.|Sau cơn mưa, em có thể ngửi mùi đất và nghe tiếng nước còn đọng trên hiên.
Tiếng dế|Động vật|Dế cầm cây đàn nhỏ,/Trốn bên bụi cỏ mềm./Em ngồi nghe thật rõ,/Một bài ca của đêm.|Tiếng dế giống tiếng đàn. Lắng nghe giúp em nhận ra âm thanh của buổi tối.
Cây bưởi|Cây cối|Bưởi giấu hoa sau lá,/Hương lại cứ ra đường./Chẳng cần khoe áo lạ,/Ai qua lòng cũng vương.|Hoa bưởi bé và kín đáo nhưng hương thơm khiến người đi ngang nhận ra.
Mặt trăng|Thiên nhiên|Trăng cài vào ngọn trúc,/Một chiếc móc vàng cong./Em ngồi yên một lúc,/Móc trôi qua mái hồng.|Nhìn lâu một chút, em sẽ nhận thấy vị trí mặt trăng thay đổi so với mái nhà.
Diều trên bãi|Quê hương|Bãi sông chiều gió tới,/Diều no gió lên cao./Dưới này em đứng đợi,/Tiếng sáo rơi ngọt ngào.|Gió nâng cánh diều, còn tiếng sáo làm buổi chiều bên sông thêm thân thuộc.
Ngõ nhỏ|Quê hương|Ngõ cong như dấu hỏi,/Hỏi ai vừa đi qua./Mùi xôi từ quán sớm,/Theo em tới sân nhà.|Mùi xôi và dáng ngõ quanh co gợi nên một nơi chốn quen thuộc.
Sớm trên đồng|Quê hương|Bờ đê còn đẫm nước,/Lúa vươn ngọn đón ngày./Cò đi nghiêng chiếc bóng,/Qua đám mạ xanh dày.|Buổi sớm trên đồng có cỏ ướt, màu mạ xanh và bóng cò đi giữa ruộng.
Con đò|Quê hương|Một mái chèo khua nước,/Vòng sóng chạy ra xa./Bờ kia đầy hoa cỏ,/Đợi con đò ghé qua.|Chiếc đò nối hai bờ sông và đưa người qua lại.
Tiếng chợ|Quê hương|Rổ cà bên thúng ớt,/Cải xanh cạnh bắp vàng./Chợ quê vừa mở mắt,/Rộn bao lời hỏi han.|Chợ quê có nhiều màu rau quả và tiếng trò chuyện thân tình.
Dừa ven biển|Quê hương|Dừa nghiêng mình hóng gió,/Tóc xanh chạm khoảng trời./Sóng đùa quanh chân cát,/Bọt trắng cười nơi nơi.|Tàu dừa trông như mái tóc, còn bọt sóng gợi một nụ cười bên bờ biển.
Đêm thành phố|Quê hương|Đèn vàng theo phố nhỏ,/Nối nhau qua ngã tư./Bé nhìn qua ô cửa,/Thấy sao sa xuống đường.|Ánh đèn dưới phố gợi hình ảnh những ngôi sao gần gũi.
Qua đèo|Quê hương|Đường đèo ôm lưng núi,/Mây ghé sát ô xe./Bé ngồi bên mẹ hỏi,/Mây đi đâu mùa hè?|Đi qua vùng núi, em có thể thấy mây rất gần và nghĩ ra nhiều câu hỏi.
Nhặt hạt|Lòng tốt|Chim làm rơi hạt nhỏ,/Em để cạnh hàng rào./Rồi lùi sau cánh cửa,/Cho chim về nhặt mau.|Giúp chim rồi đứng xa tạo cho chim cảm giác yên ổn để quay lại.
Chiếc cúc áo|Lòng tốt|Cúc lăn bên bậc cửa,/Bé nhặt đặt vào tay./Bạn gom kim với chỉ,/May cúc tròn vào ngay.|Trả lại chiếc cúc nhỏ giúp bạn giữ gìn đồ dùng của mình.
Chậm thôi|Kiên trì|Em khâu đường chỉ nhỏ,/Mũi dài gặp mũi xiêu./Tháo ra rồi khâu lại,/Áo bền thêm thương yêu.|Khi chưa vừa ý, em có thể thử lại từng chút cho đến khi quen tay.
Lời thật|Trung thực|Bóng làm nghiêng chậu cúc,/Đất rơi vãi bên hè./Em kể bà nghe hết,/Hai bà cháu vun che.|Nói thật giúp em cùng người lớn tìm cách sửa điều vừa xảy ra.
Cảm ơn|Biết ơn|Cơm thơm từ hạt lúa,/Lúa lớn giữa mưa nguồn./Em nâng bát cơm nhỏ,/Nhớ người chăm sớm hôm.|Từ hạt lúa đến bát cơm có công sức của nhiều người.
Chiếc lá đánh dấu|Đọc sách|Em kẹp vào trang giấy,/Một chiếc lá bàng khô./Mai mở ra còn thấy,/Chuyện chờ ở ven hồ.|Chiếc lá làm dấu giúp em tìm ngay đoạn truyện đang đọc dở.
Thư gửi bạn|Tình bạn|Tờ thư vuông bốn góc,/Em viết kín hàng đầu./Kể cơn mưa lách tách,/Trên tàu chuối vườn sau.|Lá thư giúp bạn ở xa hình dung được những điều đang diễn ra quanh em.
Tưới mầm|Kiên trì|Mỗi ngày em một gáo,/Tưới bên gốc rau dền./Một tuần sau dạo bước,/Lá hồng nghiêng chào em.|Chăm cây đều đặn giúp em nhìn thấy kết quả từ những việc nhỏ.
Dấu tay|Gia đình|Cùng in tay lên giấy,/Mực tím hóa vườn hoa./Bàn tay em bé nhất,/Nằm giữa tay mẹ, ba.|Những dấu tay khác cỡ tạo nên bức tranh chung của cả gia đình.
Ghế đọc chung|Lòng tốt|Chiếc ghế còn hơi chật,/Hai bạn xích gần nhau./Quyển truyện vừa mở rộng,/Chim bay qua hai đầu.|Các bạn nhường chỗ và cùng thưởng thức một quyển truyện.
Lớp học cuối ngày|Trường lớp|Khăn lau đi một lượt,/Mặt bàn sáng như gương./Nắng ghé qua cửa lớp,/Đậu vàng lên ghế gỗ.|Dọn dẹp sau giờ học làm phòng học sạch sẽ để đón buổi học mới.
Mưa trên tàu chuối|Cây cối|Từng hạt mưa gõ nhịp,/Lá chuối rộng làm đàn./Gà nép mình dưới bếp,/Nghe sân nhà rộn vang.|Những giọt mưa chạm tàu lá tạo tiếng lộp bộp giống một bản nhạc.
Lời chào sáng|Lòng tốt|Em chào cô quét phố,/Cô gật đầu cười tươi./Đường hôm nay sạch quá,/Nắng theo chân hai người.|Lời chào nhỏ giúp em bày tỏ sự quý mến với người giữ đường phố sạch đẹp.
`
  .trim()
  .split("\n");

// Reading rows contain the correct answer followed by two plausible alternatives.
// The builder below varies its position so children must read the choices.
const proseRows = `
Khu vườn thức giấc|Thiên nhiên|Buổi sáng, những giọt sương long lanh đọng trên chiếc lá. Ánh nắng nhẹ nhàng đánh thức khu vườn nhỏ.|Giọt sương đọng ở đâu?|Trên chiếc lá|Trong chiếc giỏ|Dưới mái hiên
Cửa sổ của bà|Gia đình|Bên cửa sổ, bà đặt một chậu hoa nhài. Mỗi tối, mùi thơm nhè nhẹ theo gió lùa qua màn khiến căn phòng trở nên dễ chịu.|Hoa nhài được bà đặt ở đâu?|Bên cửa sổ|Trên nóc tủ|Dưới gầm bàn
Đường ra biển|Quê hương|Con đường cát vòng qua rặng phi lao. Chưa nhìn thấy mặt biển, bé đã nghe tiếng sóng dội đều sau hàng cây.|Điều gì báo cho bé biết biển ở gần?|Tiếng sóng|Mùi hoa nhài|Bóng con đò
Vườn dưa|Cây cối|Dưới tán lá rộng, từng quả dưa nằm trên ổ rơm vàng. Ông vạch khẽ một chiếc lá để bé nhìn những sọc xanh chạy dài quanh vỏ.|Ổ của những quả dưa làm từ gì?|Rơm vàng|Cát trắng|Giấy màu
Sân trường tháng ba|Trường lớp|Những cánh hoa xoan rắc tím lối đi cạnh sân trường. Giờ ra chơi, mấy bạn gom cánh rụng xếp thành một con bướm.|Các bạn xếp hình gì?|Con bướm|Chiếc thuyền|Mặt trăng
Chân mèo|Động vật|Mèo bước qua nền gạch vừa lau. Vài dấu chân nhỏ hiện lên rồi mờ dần khi nền nhà khô hẳn.|Vì sao dấu chân mèo mờ dần?|Nền gạch dần khô|Mèo lấy đuôi xóa|Gió cuốn viên gạch đi
Bến đò mưa|Quê hương|Mưa rắc bụi mỏng trên mặt sông. Người lái đò kéo tấm bạt xanh để mấy chiếc giỏ của khách khỏi ướt.|Tấm bạt xanh dùng để làm gì?|Che giỏ khỏi mưa|Làm mái chèo|Đánh dấu bến
Góc bàn học|Trường lớp|Hộp bút của Na có hai ngăn. Na cất bút chì ở ngăn dài, còn tẩy và đồ chuốt bút nằm gọn trong ngăn nhỏ.|Na cất tẩy ở đâu?|Ngăn nhỏ|Ngăn dài|Kệ sách
Sợi chỉ đỏ|Gia đình|Mẹ khâu chiếc cúc bằng sợi chỉ đỏ. Bé giữ cuộn chỉ khỏi lăn và cứ ngắm ngôi sao nhỏ hiện dần ở tâm chiếc cúc.|Bé giúp mẹ việc gì?|Giữ cuộn chỉ|Đan khăn len|Cắt vải áo
Đám mây cá voi|Thiên nhiên|Đám mây trắng có cái bụng tròn và chiếc đuôi cong. Một cơn gió đến, chú cá voi trên trời duỗi dài ra như dải lụa.|Điều gì làm hình đám mây thay đổi?|Cơn gió|Mái nhà|Cánh diều giấy
Vũng nước sau mưa|Thiên nhiên|Trong vũng nước, hàng cau đứng lộn ngược. Một chiếc lá rơi xuống làm bóng cau đung đưa thành những vòng nhỏ.|Cái gì làm mặt nước gợn sóng?|Chiếc lá rơi|Con đom đóm|Bông hoa nở
Giàn thiên lý|Cây cối|Giàn thiên lý leo kín một góc hiên. Đến chiều, cả nhà đặt bàn dưới bóng lá và nhặt những chùm hoa thơm để nấu canh.|Cả nhà dùng hoa thiên lý làm gì?|Nấu canh|Gấp thuyền|Tô màu
Bức tường vẽ|Tình bạn|Hai bạn dùng giấy lớn dán tạm lên tường để vẽ biển. Minh tô phần nước xanh, còn An chấm những hạt cát vàng dọc bờ.|An vẽ phần nào của bãi biển?|Hạt cát vàng|Nước biển xanh|Thuyền đánh cá
Vườn rau trên sân thượng|Cây cối|Bác trồng cải trong mấy chiếc khay dài. Chiếc nào cũng có lỗ dưới đáy để nước thừa chảy ra sau mỗi lần tưới.|Vì sao khay trồng rau có lỗ?|Để nước thừa thoát ra|Để che nắng cho rau|Để lá cải đổi màu
Cúc áo của gấu|Đồ chơi|Con gấu bông đeo chiếc áo có hai cúc nâu. Chiếc cúc trên hơi méo vì chính tay Mi đã tập khâu nó vào chiều qua.|Ai khâu chiếc cúc trên?|Mi|Bà ngoại|Bạn An
Đêm có đom đóm|Động vật|Bụi cỏ ven mương bỗng sáng lên một chấm xanh. Rồi thêm mấy chú đom đóm bay chậm, như đang cầm đèn tìm lối.|Những chấm sáng ven mương là gì?|Đom đóm|Hoa cúc|Hạt sương đỏ
Lối vào thư viện|Đọc sách|Sát cửa thư viện có một chiếc giỏ đựng thẻ đánh dấu trang. Ai muốn gấp sách lại giữa chừng có thể mượn một thẻ rồi trả vào giỏ khi đọc xong.|Thẻ trong giỏ giúp bạn đọc làm gì?|Đánh dấu trang đang đọc|Đo chiều dài bàn|Vẽ bìa sách
Cây đàn của gió|Thiên nhiên|Những ống tre ngắn dài treo dưới hiên khẽ chạm nhau khi gió thổi. Âm thanh trầm bổng khiến bé ngỡ có ai đang chơi đàn.|Tiếng nhạc được tạo ra bằng cách nào?|Các ống tre chạm nhau|Chim đập cánh xuống ao|Hạt mưa gõ lên bàn
Màu của đất|Quê hương|Mưa vừa dứt, con đường đất đỏ sẫm màu hơn. Bên rìa đường, cỏ xanh nổi bật như một đường viền mới vẽ.|Sau cơn mưa, con đường trông thế nào?|Đỏ sẫm hơn|Trắng như bột|Vàng như nắng
Chiếc khăn mùi soa|Gia đình|Ba thêu chữ cái đầu tên em ở góc khăn trắng. Nhờ thế, em nhận đúng khăn của mình dù trên dây phơi có mấy chiếc giống hệt nhau.|Dấu hiệu nào giúp em nhận khăn?|Chữ thêu ở góc|Mùi hương của gió|Chiều dài dây phơi
Dưới bóng me|Tình bạn|Buổi trưa, đôi bạn trải tờ giấy lên ghế đá dưới bóng me. Trên tờ giấy, hai chiếc lá xinh nằm cạnh nhau thành đôi tai thỏ.|Đôi tai thỏ được xếp bằng gì?|Hai chiếc lá|Hai viên đá|Hai sợi len
Buổi chợ đầu ngõ|Quê hương|Cô hàng rau rắc ít nước lên bó cải xanh. Mấy giọt li ti bám trên lá, sáng lấp lánh dưới bóng đèn vàng đầu chợ.|Giọt nước bám trên thứ gì?|Lá cải|Quai giỏ|Mái ô
Bức rèm xanh|Cây cối|Dây đậu leo trên những sợi dây căng đứng. Lá đan vào nhau như tấm rèm, để lọt vài chấm nắng xuống bậc thềm.|Vì sao giàn đậu giống tấm rèm?|Lá đan vào nhau|Hoa có hình chuông|Hạt đậu màu nâu
Tờ lịch nhỏ|Gia đình|Tối chủ nhật, Hà cùng mẹ lật xem tờ lịch tuần tới. Hà vẽ một bông hoa vào ngày hai mẹ con định về thăm bà.|Bông hoa trên lịch nhắc Hà điều gì?|Ngày về thăm bà|Ngày mua màu vẽ|Ngày thay tờ lịch
Hòn sỏi vằn|Thiên nhiên|Bên suối có hòn sỏi với một vệt trắng uốn quanh lưng. Khi nhúng xuống nước, các vân đá hiện lên rõ hơn dưới mắt bé.|Khi nào vân đá hiện rõ hơn?|Khi sỏi được nhúng nước|Khi sỏi nằm trong túi|Khi sỏi được bọc giấy
Chuông ở cổ dê|Động vật|Trên con đường cỏ, chú dê nhỏ bước đi lững thững. Chiếc chuông buộc lỏng ở vòng cổ rung leng keng theo từng bước chân.|Vì sao tiếng chuông vang lên?|Dê bước đi làm chuông rung|Mưa rơi vào bát|Gió thổi qua cành
Mùi bắp luộc|Gia đình|Ba mở hé nắp nồi, hơi nóng mang theo mùi bắp thơm. Bé xếp mấy chiếc đĩa trên bàn để chờ từng bắp vàng còn bọc lá.|Trong lúc chờ bắp, bé làm gì?|Xếp đĩa lên bàn|Phơi lá bắp|Đong gạo vào nồi
Sân gạch giữa trưa|Thiên nhiên|Bức tường chắn nắng tạo một khoảnh mát trên sân. Chú chó chọn đúng chỗ ấy, gác mõm lên hai chân trước rồi nhắm mắt.|Vì sao chú chó nằm cạnh tường?|Chỗ ấy có bóng mát|Chỗ ấy có mưa|Chỗ ấy có bát nước
Mắt lưới|Quê hương|Bác ngư dân trải tấm lưới lên bãi cát khô. Bác luồn sợi dây qua chỗ mắt lưới bị rách, thắt lại từng nút chắc chắn.|Bác ngư dân đang làm gì?|Vá chỗ rách trên lưới|Đẽo mái chèo|Căng buồm ra khơi
Hộp ký ức|Gia đình|Trong hộp thiếc, ông cất một vé tàu đã ngả màu. Mỗi lần nhìn tấm vé, ông lại nhớ chuyến đi thăm biển đầu tiên với bà.|Tấm vé khiến ông nhớ chuyện gì?|Chuyến thăm biển với bà|Buổi học đầu năm|Một trận bóng đá
Củ cà rốt|Cây cối|Bên trên luống đất chỉ thấy chùm lá xanh xòe rộng. Đến lúc nhổ lên, bé mới thấy củ cà rốt màu cam ẩn ngay dưới chân mình.|Phần màu cam của cà rốt nằm ở đâu?|Dưới đất|Trên ngọn lá|Trong bông hoa
Cánh chim chiều|Động vật|Một đàn chim nhỏ hạ xuống hàng dây trước nhà. Chúng đậu cách nhau từng khoảng, trông xa như những nốt nhạc trên dòng kẻ.|Hàng chim gợi cho bé hình ảnh gì?|Nốt nhạc trên dòng kẻ|Hạt đỗ trong nồi|Cánh hoa trong giỏ
Dấu chân ở bãi bồi|Quê hương|Một hàng dấu chân gà dẫn từ bãi đất ướt đến bụi chuối. Bé nhìn theo mà đoán cô gà mái đã ghé đó sau cơn mưa.|Bé dựa vào đâu để đoán đường đi của gà?|Hàng dấu chân|Một chiếc chuông|Màu của thân chuối
Lá thư thơm|Tình bạn|Bạn Vy kẹp trong thư một bông hoa khô. Khi mở phong bì, Linh thấy những cánh tím mỏng vẫn giữ nguyên hình ngôi sao.|Vy gửi kèm lá thư thứ gì?|Một bông hoa khô|Một hòn sỏi tròn|Một chiếc lá tươi
Nắng trong lớp|Trường lớp|Nắng trượt qua khe rèm thành những dải sáng trên sàn. Cô khép rèm bớt một chút để bảng không bị lóa khi các bạn đọc bài.|Vì sao cô khép bớt rèm?|Để các bạn nhìn bảng rõ hơn|Để phấn lâu mòn|Để bàn ghế mát cả đêm
Gáo nước ven đường|Lòng tốt|Bên hiên nhà, bà đặt bình nước uống và mấy chiếc cốc sạch. Sáng nào bà cũng thay nước để bác đưa thư ghé nghỉ có thể dùng.|Vì sao bà chuẩn bị bình nước?|Để mời người ghé nghỉ uống|Để tưới rau trong đêm|Để nuôi cá nhỏ
Bầy vịt về chuồng|Động vật|Mặt ao ánh lên sắc hồng của buổi chiều. Bầy vịt bơi thành hàng về phía bậc đất, để lại phía sau những vệt sóng dài.|Bầy vịt để lại gì trên mặt ao?|Những vệt sóng|Một đường phấn|Mấy quả trứng
Hạt nảy mầm|Cây cối|Hôm qua, hạt đỗ còn nằm yên giữa lớp bông ẩm. Sáng nay, vỏ đã tách và một chiếc rễ trắng vừa nhú ra ở đầu hạt.|Điều gì cho thấy hạt đã bắt đầu nảy mầm?|Một chiếc rễ trắng nhú ra|Lớp bông chuyển đỏ|Chiếc cốc đầy nước
Bóng rối|Gia đình|Tối đến, mẹ đặt đèn chiếu vào bức tường trống. Hai ngón tay vươn lên thành đôi tai thỏ, còn cổ tay khẽ động làm chú thỏ cúi đầu.|Đôi tai thỏ trên tường được tạo từ gì?|Hai ngón tay|Hai chiếc bút chì|Hai chiếc thìa
Người gác vườn|Cây cối|Giữa luống cải có một hình nộm đội nón lá và khoác áo nâu cũ. Gió thổi hai ống tay áo phất phơ như người đang vẫy chào.|Điều gì khiến tay áo hình nộm chuyển động?|Gió thổi|Bé kéo dây|Chim đẩy nón
Tiệm sửa xe|Quê hương|Chú thợ nhúng chiếc săm đã bơm hơi xuống chậu nước. Một chỗ nổi bọt li ti giúp chú tìm được vết thủng rất nhỏ.|Dấu hiệu nào chỉ chỗ săm bị thủng?|Bọt li ti nổi lên|Nước đổi màu vàng|Chiếc săm kêu to
Trái thị|Gia đình|Bà đặt trái thị chín trên chiếc đĩa sứ nhỏ. Chỉ một lúc, mùi thơm đã quanh quẩn trong phòng như lời mời bé ghé thăm.|Trái thị chín được bà đặt trên gì?|Đĩa sứ nhỏ|Gối vải mềm|Giá gỗ cao
Giỏ giấy vụn|Trường lớp|Ở cuối lớp có một giỏ riêng cho giấy đã viết cả hai mặt. Mỗi tuần, lớp mang giấy tới điểm thu gom để số giấy ấy được tái chế.|Loại giấy nào được cho vào giỏ?|Giấy đã viết cả hai mặt|Vở mới còn trắng|Giấy gói dính thức ăn
Mái nhà ngày mưa|Thiên nhiên|Giọt nước chảy dọc viên ngói rồi rơi xuống chậu đất. Bé kê một chiếc thùng hứng ở dưới, định dùng nước mưa tưới cây khi trời tạnh.|Bé định dùng nước trong thùng làm gì?|Tưới cây|Pha màu thực phẩm|Nuôi cá trong bể
Lịch trực nhật|Trường lớp|Trên bảng tin, mỗi tổ dán một bông hoa giấy cạnh tên ngày trực. Tổ của Nam có bông hoa ở ô thứ năm nên chiều ấy các bạn ở lại lau bàn.|Tổ Nam trực vào ngày nào?|Thứ năm|Thứ hai|Chủ nhật
Khung ảnh tre|Gia đình|Chị ghép bốn que tre thành khung vuông rồi buộc các góc bằng dây màu. Ở giữa, chị đặt bức ảnh cả nhà chụp cạnh cây bưởi.|Khung ảnh của chị được ghép từ gì?|Bốn que tre|Bốn tấm kính|Bốn mảnh vải
Mùi sau cơn mưa|Thiên nhiên|Khi mưa ngớt, hương đất ẩm lan lên từ luống hoa trước cửa. Bé đứng yên một lúc và nghe rõ cả tiếng nước chảy trong máng nhỏ.|Âm thanh nào bé nghe sau mưa?|Nước chảy trong máng|Trống trường vang|Thuyền máy chạy
Chiếc thìa trong cốc|Khám phá|Bé đặt chiếc thìa vào cốc nước và nhìn nghiêng qua thành cốc. Phần thìa chìm trong nước trông như lệch khỏi phần nằm phía trên.|Phần thìa nào trông như bị lệch?|Phần chìm trong nước|Phần cầm trong tay|Phần nằm trên khăn
Hộp hạt giống|Cây cối|Mỗi ngăn hộp có một túi hạt và mảnh giấy ghi tên rau. Nhờ mảnh giấy, cả lớp biết mình sắp gieo cải hay gieo mồng tơi.|Mảnh giấy ghi tên rau giúp ích gì?|Giúp phân biệt hạt giống|Giúp hạt lớn ngay|Giúp đất đổi màu
Tấm thiệp nhỏ|Biết ơn|Bé gấp đôi tờ bìa vàng, dán lên một bông hoa bằng len. Bên trong, bé viết lời cảm ơn cô thủ thư đã tìm giúp mình quyển sách yêu thích.|Bé làm thiệp để cảm ơn ai?|Cô thủ thư|Bác bảo vệ|Chú lái xe
`
  .trim()
  .split("\n");

const proverbRows = `
Có công mài sắt, có ngày nên kim.|Kiên trì|Nếu em luyện tập đều đặn, một việc khó có thể dần trở nên dễ làm.
Đi một ngày đàng, học một sàng khôn.|Học hỏi|Đi đến nơi mới và quan sát giúp em học được nhiều điều.
Uống nước nhớ nguồn.|Biết ơn|Khi đón nhận điều tốt đẹp, hãy nhớ đến những người đã giúp làm nên điều đó.
Ăn quả nhớ kẻ trồng cây.|Biết ơn|Khi ăn quả ngon hay hưởng thành quả, em hãy biết ơn người đã chăm chút cho nó.
Lá lành đùm lá rách.|Lòng tốt|Người có điều kiện thuận lợi có thể chia sẻ để người đang khó khăn được đỡ vất vả.
Thương người như thể thương thân.|Lòng tốt|Hãy quan tâm đến cảm xúc và nhu cầu của người khác như em quan tâm đến mình.
Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.|Đoàn kết|Cùng nhau góp sức, nhiều người có thể làm được việc mà một người khó làm.
Một con ngựa đau, cả tàu bỏ cỏ.|Tình bạn|Khi một thành viên gặp chuyện buồn, những người bên cạnh cũng quan tâm, lo lắng.
Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.|Lòng tốt|Bầu và bí khác nhau mà cùng lớn trên một giàn. Con người cũng có thể đùm bọc nhau dù có nhiều điểm khác biệt.
Học ăn, học nói, học gói, học mở.|Học hỏi|Ngay cả những việc hằng ngày cũng cần được quan sát và tập luyện.
Tốt gỗ hơn tốt nước sơn.|Trung thực|Điều tốt ở bên trong và việc một người làm đáng quý hơn vẻ ngoài bóng bẩy.
Cái nết đánh chết cái đẹp.|Lòng tốt|Cách cư xử tử tế của em là vẻ đẹp lâu bền.
Chớ thấy sóng cả mà ngã tay chèo.|Kiên trì|Khi công việc gặp khó khăn, hãy bình tĩnh tìm cách tiếp tục.
Kiến tha lâu cũng đầy tổ.|Kiên trì|Mỗi lần góp một chút, qua nhiều ngày em sẽ đạt được kết quả lớn.
Nước chảy đá mòn.|Kiên trì|Điều nhỏ bé được lặp lại bền bỉ cũng có thể tạo ra thay đổi.
Năng nhặt chặt bị.|Kiên trì|Nếu em chịu khó gom góp từng chút một, chiếc túi nhỏ rồi cũng sẽ đầy.
Học thầy không tày học bạn.|Tình bạn|Bên cạnh bài học từ thầy cô, các bạn còn có thể chia sẻ nhiều cách học hay cho nhau.
Không thầy đố mày làm nên.|Biết ơn|Câu nói nhắc ta trân trọng công lao hướng dẫn của người thầy.
Muốn biết phải hỏi, muốn giỏi phải học.|Học hỏi|Em có thể hỏi khi chưa hiểu và luyện tập để làm việc ngày càng thành thạo.
Lời chào cao hơn mâm cỗ.|Lễ phép|Một lời chào chân thành thể hiện sự tôn trọng, quý mến.
Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.|Lễ phép|Hãy chọn lời chân thật, dịu dàng để người nghe hiểu và cảm thấy được tôn trọng.
Đói cho sạch, rách cho thơm.|Trung thực|Dù gặp hoàn cảnh khó khăn, em vẫn có thể sống ngay thẳng và giữ lòng tự trọng.
Cây ngay không sợ chết đứng.|Trung thực|Khi sống thật thà, em có thể bình tĩnh nói rõ điều mình đã làm.
Giấy rách phải giữ lấy lề.|Trung thực|Dù việc có khó, mình vẫn nên giữ cách cư xử tốt đẹp.
Gần mực thì đen, gần đèn thì sáng.|Tình bạn|Thói quen của những người xung quanh có thể ảnh hưởng đến mình. Hãy học những điều tốt ở bạn bè.
Chị ngã em nâng.|Gia đình|Khi một người trong gia đình gặp khó, những người còn lại cùng đỡ đần.
Anh em như thể tay chân, rách lành đùm bọc, dở hay đỡ đần.|Gia đình|Anh chị em thân thiết như tay với chân. Khi một người gặp khó, người kia có thể giúp đỡ.
Lá rụng về cội.|Quê hương|Dù đi xa, con người vẫn thường nhớ và muốn trở về nơi mình lớn lên.
Có làm thì mới có ăn.|Chăm chỉ|Lao động và chăm sóc từng ngày mới tạo nên thức ăn cùng những vật dụng ta dùng.
Có chí thì nên.|Kiên trì|Có mục tiêu và chịu khó từng bước giúp em tiến gần điều mình muốn làm.
`
  .trim()
  .split("\n");

const storyRows = `
Vệt mực trên bàn|Trung thực|Khi Minh đặt bút xuống, một giọt mực xanh loang trên mặt bàn mới lau. Cậu định lấy quyển vở che đi, nhưng rồi bước đến bên cô và kể lại. Hai cô trò lấy khăn thấm từng chút mực. Cuối buổi, Minh tự kê một miếng giấy lót dưới lọ mực.|Sau khi làm đổ mực, Minh đã chọn làm gì?|Kể thật với cô và cùng lau bàn|Để nguyên vở che vết mực|Đổ lỗi cho lọ mực của bạn
Hạt đậu chậm thức|Kiên trì|Ai cũng có một cốc đỗ đặt trên bậu cửa lớp. Sáng thứ ba, cốc của Hà vẫn im lìm trong khi cốc bên cạnh đã nhú rễ. Hà sờ thấy bông hơi khô nên nhỏ thêm ít nước. Hai hôm sau, một đầu rễ trắng ló ra, và Hà vẽ cẩn thận ngày ấy vào sổ.|Hà làm gì khi thấy bông trong cốc hơi khô?|Nhỏ thêm ít nước|Bỏ hết hạt đi|Lấy cây của bạn thay vào
Chiếc vé xe buýt|Biết ơn|Lần đầu đi xe buýt cùng ba, Na suýt để quên chiếc túi vải trên ghế. Một cô ngồi phía sau gọi với theo và đưa túi cho em. Na ôm chiếc túi, quay lại nhìn cô rồi nói lời cảm ơn. Từ hôm ấy, em tập nhìn lại chỗ ngồi mỗi khi đứng dậy.|Sau chuyến đi, Na tập thói quen nào?|Nhìn lại chỗ ngồi trước khi rời đi|Chỉ mang túi thật lớn|Giữ vé trong giày
Hai chiếc bánh|Lòng tốt|Tú có hai chiếc bánh tròn, một chiếc hơi méo ở rìa. Em định giấu chiếc đẹp cho mình, chợt nhớ bạn Linh thích những thứ có hình trăng khuyết. Tú đưa cả hai cho bạn chọn. Linh cười, cầm chiếc méo và bảo trăng hôm nay có vị thơm quá.|Vì sao Linh thích chiếc bánh hơi méo?|Nó gợi hình trăng khuyết|Nó có màu tím|Nó được gói trong lá
Cây cầu cho kiến|Khám phá|Một vệt nước cắt ngang đường kiến bò giữa sân. Bình đặt một cọng rơm sát đất, bắc qua chỗ ướt rồi lùi lại quan sát. Một chú kiến dò râu lên cầu, sau đó cả hàng nối bước. Bình để nguyên cọng rơm cho đến khi đoàn kiến đi hết.|Vật gì trở thành cây cầu của kiến?|Một cọng rơm|Một chiếc vòng|Một trang vở
Bức tranh thiếu màu|Tình bạn|Nhóm của Vy vẽ khu vườn nhưng không tìm thấy bút màu xanh lá. Hải nhìn hai thỏi màu nước xanh dương và vàng nằm trong hộp rồi đề nghị thử pha. Trên đĩa, một màu xanh non xuất hiện. Cả nhóm thay nhau chấm lá cho khu vườn vừa thức dậy.|Nhóm bạn có màu xanh lá bằng cách nào?|Pha xanh dương với vàng|Đổi sang vẽ sa mạc|Nhặt lá ép lên giấy
Sổ mượn sách|Trường lớp|Kệ sách lớp Ba hay trống một chỗ mà không ai nhớ ai đang đọc quyển sách ấy. My đề nghị để một quyển sổ cạnh kệ. Bạn mượn ghi tên sách và đánh dấu khi trả. Tuần sau, cả lớp biết quyển truyện về loài ong đang ở chỗ nào để hẹn nhau đọc tiếp.|Quyển sổ cạnh kệ có tác dụng gì?|Giúp cả lớp theo dõi sách mượn và trả|Giúp đếm số ghế trong lớp|Dùng để chép chính tả
Lời hứa với luống rau|Trách nhiệm|Bà đi vắng hai hôm, nhờ Sóc trông luống rau húng. Chiều đầu, trời mưa nên em chỉ ghé nhìn đất đã ẩm. Chiều sau nắng hanh, em tưới bằng chiếc ca nhỏ để nước không xối bật gốc. Bà về, hai bà cháu hái vài lá bỏ vào bát canh.|Vì sao chiều đầu Sóc chưa cần tưới?|Mưa đã làm đất ẩm|Rau đã bị nhổ hết|Sóc hết ca đựng nước
Chiếc áo mưa vàng|Tình bạn|Tan học, mưa rào đến nhanh khiến Mơ đứng lại dưới mái hiên. Huy có áo mưa và thấy nhà mình gần trường hơn nhà bạn. Huy nhờ mẹ báo với mẹ Mơ rằng hai bạn đang chờ ở cửa lớp. Chẳng bao lâu, hai chiếc ô đủ rộng xuất hiện sau màn mưa.|Hai bạn đã làm gì khi chưa có đủ áo mưa?|Chờ dưới mái hiên và nhờ người lớn báo tin|Chạy thật nhanh qua đường|Để Mơ tự đi về
Mẻ bánh đầu tiên|Kiên trì|Mẻ bánh đầu của hai chị em dính chặt vào khay. Chị nhìn mặt khay khô rồi nhớ mình quên phết dầu. Lần tiếp theo, em quét một lớp dầu mỏng trước khi chị xếp bột. Khi bánh chín, cả hai lấy được từng chiếc nguyên vẹn và cùng cười vì đã tìm ra cách.|Điều gì thay đổi trong lần nướng sau?|Hai chị em phết dầu lên khay|Hai chị em bỏ hết bột|Chị cất khay vào tủ
Bưu thiếp cho ông|Gia đình|Ông nhớ cây khế ở sân nhà nhưng chưa về chơi được. Liên đứng bên cửa, vẽ chùm quả có năm cạnh và đốm nắng nghiêng trên lá. Em nhờ mẹ gửi tranh trong một phong bì. Ít hôm sau, ông gọi về bảo rằng mở thư ra là thấy cả khoảng sân quen thuộc.|Vì sao Liên vẽ cây khế?|Vì ông đang nhớ cây khế ở nhà|Vì Liên muốn làm bài thi vẽ|Vì cây vừa bị đốn
Tiếng hát sau sân khấu|Tình bạn|Trước buổi diễn, Khôi cứ quên mất câu hát mở đầu. Diễm đứng sát bên bạn, khe khẽ hát thử hai tiếng đầu rồi chờ. Khôi bắt được giai điệu và hát trọn bài. Sau buổi diễn, cậu cảm ơn Diễm vì đã nhắc vừa đủ để mình tự hát tiếp.|Diễm giúp Khôi bằng cách nào?|Khẽ nhắc hai tiếng mở đầu|Hát thay toàn bộ bài|Bỏ qua phần của Khôi
Lối đi cho bác xe đẩy|Lòng tốt|Giờ vẽ phấn, các bạn dựng hàng ghế làm cổng lâu đài ngay giữa lối. Thấy bác lao công đẩy xe tới, Hạ đề nghị dời cổng sát mép sân. Các bạn chuyền ghế cho nhau và vẽ thêm lối vào mới. Bác đi qua, còn lâu đài của nhóm bỗng có hẳn một con đường rộng.|Vì sao nhóm bạn chuyển cổng lâu đài?|Để bác lao công có lối đẩy xe|Để lâu đài thấp hơn|Để che kín vệt phấn
Hộp màu tìm được|Trung thực|Bên bồn hoa có một hộp màu chưa ghi tên. Tài mang đến chỗ cô và kể rõ mình nhặt được ở đâu. Cuối giờ, một bạn đến tả đúng chiếc nắp có hình cá cùng chiếc bút vàng đã ngắn. Nhận lại hộp, bạn rủ Tài về bàn vẽ chung một con cá vàng.|Chi tiết nào giúp nhận đúng hộp màu?|Nắp hình cá và chiếc bút vàng đã ngắn|Một nhánh hoa trên bàn|Dây giày màu đỏ của bạn
Hàng cây biết kể chuyện|Quê hương|Lớp của Mi đi dạo trên con đường có hai hàng sao cao. Bác bảo vệ kể ngày bé bác đã tưới cho mấy cây con ở đây. Mi ngước lên những tán lá đang che mát cả nhóm rồi ghi chuyện ấy vào sổ. Dưới hình cây, em viết tên những người đã chăm cây.|Điều gì khiến Mi muốn ghi lại câu chuyện?|Biết người đã chăm những cây cho bóng mát|Muốn đếm tất cả lá trên đường|Thấy sổ sắp hết trang
Giờ nghỉ của rùa|Động vật|Bọn trẻ thấy một chú rùa đang phơi nắng trên tảng đá ở hồ. Mấy bạn muốn lại thật gần để thấy hoa văn trên mai. Thấy rùa rụt cổ, Dung rủ mọi người lùi về sau hàng rào và ngồi yên. Một lúc sau, rùa lại thong thả ngẩng đầu, còn cả nhóm vẫn nhìn được từ xa.|Vì sao Dung rủ các bạn lùi lại?|Để chú rùa cảm thấy yên ổn|Để tìm cành cây dài|Để thả thêm đá xuống hồ
Chiếc đồng hồ bằng bóng|Khám phá|Sáng chủ nhật, Nam cắm một chiếc que vào chậu cát rồi đặt chậu ở chỗ có nắng. Cậu lấy sỏi đánh dấu đầu bóng của que. Khi ăn trưa xong, Nam trở lại và thấy bóng đã rời viên sỏi ban đầu. Cậu vẽ hai vị trí vào sổ, để chiều mai thử lại.|Nam dùng viên sỏi để làm gì?|Đánh dấu vị trí đầu bóng|Giữ kim đồng hồ chạy|Đếm những chiếc que
Mảnh ghép cuối cùng|Đoàn kết|Bức tranh ghép hình ngọn hải đăng bị thiếu một mảnh ở góc. Mỗi bạn tìm một nơi đã ngồi chơi, còn Quyên kiểm tra chiếc hộp. Em nghe tiếng lách cách ở đáy, bèn nhấc lớp giấy lót lên. Mảnh ghép xanh nằm ngay dưới đó, đủ cho cả nhóm hoàn thành biển trời của mình.|Quyên tìm thấy mảnh ghép ở đâu?|Dưới lớp giấy lót trong hộp|Sau khung cửa sổ|Trong túi áo của bạn
Bông hoa không hái|Thiên nhiên|Trên đường đi học, An gặp bông hoa cam mọc cạnh chân rào. Em muốn đem tới lớp nhưng thấy một con bướm đang đậu trên cánh. An ngồi xuống phác hoa vào sổ rồi đứng dậy đi tiếp. Đến lớp, bức vẽ giúp em kể cho cả nhóm nghe về vị khách có đôi cánh mỏng.|An đem gì đến lớp để kể chuyện?|Bức vẽ bông hoa|Con bướm trong hộp|Cả bụi cây bên đường
Ba lần tập thắt nơ|Kiên trì|Lần đầu thắt dây giày, hai vòng dây của Nhi tuột khỏi tay. Lần thứ hai, em thắt được nút nhưng một bên dài quá. Anh ngồi cạnh, chậm rãi làm mẫu để Nhi nhìn từng động tác. Ở lần thứ ba, chiếc nơ nhỏ nằm ngay ngắn và Nhi tự gõ nhịp chân lên nền nhà.|Điều gì giúp Nhi thắt nơ tốt hơn?|Quan sát anh làm mẫu rồi tự tập lại|Nhờ anh thắt luôn cả hai giày|Đổi sang một đôi giày lớn
`
  .trim()
  .split("\n");

function entry(
  kind: Kind,
  index: number,
  title: string,
  text: string,
  topic: string,
  level: number,
  ageMin: number,
  ageMax = 12,
): Lesson {
  return {
    id: kind + "-" + (index + 1),
    kind,
    title,
    text,
    level,
    ageMin,
    ageMax,
    topic,
    source: original,
  };
}

function readingLesson(
  row: string,
  index: number,
  kind: "prose" | "story",
): Lesson {
  const [title, topic, text, question, right, second, third] = row.split("|");
  const correct = index % 3;
  const answers = [second, third];
  answers.splice(correct, 0, right);
  return {
    ...entry(
      kind,
      index,
      title,
      text,
      topic,
      kind === "prose" ? 6 : 7,
      kind === "prose" ? 7 : 8,
    ),
    source: kind === "prose" && index === 0 ? provided : original,
    question,
    answers,
    correct,
  };
}

const wordLessons = wordGroups
  .flatMap(([topic, words]) => words.map((text) => ({ topic, text })))
  .map(({ topic, text }, index) => {
    const simple = /^[a-z ]+$/u.test(text);
    return entry(
      "word",
      index,
      text,
      text,
      topic,
      simple ? 2 : 3,
      text.includes(" ") ? 6 : 5,
    );
  });

const sentenceLessons = sentenceGroups
  .flatMap(([topic, lines]) => lines.map((text) => ({ topic, text })))
  .map(({ topic, text }, index) =>
    entry("sentence", index, text.replace(/[.!?]$/u, ""), text, topic, 4, 6),
  );

const dictationSentences = sentenceLessons
  .filter((_, index) => index % 3 === 0)
  .map(({ title, text, topic }, index) =>
    entry(
      "dictation",
      index,
      "Nghe câu " + (index + 1) + " · " + topic,
      text,
      topic,
      8,
      title.length > 40 ? 8 : 6,
    ),
  );

export const lessons: Lesson[] = [
  ...keyboard.map(([title, text], index) =>
    entry("keys", index, title, text, "Bàn phím", 1, 5),
  ),
  ...wordLessons,
  ...sentenceLessons,
  ...poemRows.map((row, index) => {
    const [title, topic, lines, meaning] = row.split("|");
    return {
      ...entry("poem", index, title, lines.split("/").join("\n"), topic, 5, 6),
      source: index === 0 ? provided : original,
      meaning,
    };
  }),
  ...proseRows.map((row, index) => readingLesson(row, index, "prose")),
  ...proverbRows.map((row, index) => {
    const [text, topic, meaning] = row.split("|");
    return {
      ...entry("proverb", index, text.replace(/\.$/u, ""), text, topic, 4, 7),
      source: "Ca dao, tục ngữ và thành ngữ Việt Nam, lưu truyền dân gian.",
      meaning,
    };
  }),
  ...storyRows.map((row, index) => readingLesson(row, index, "story")),
  ...dictationSentences,
  ...wordLessons
    .filter((_, index) => index % 10 === 5)
    .map(({ text, topic }, index) =>
      entry(
        "dictation",
        dictationSentences.length + index,
        "Nghe từ " + (index + 1) + " · " + topic,
        text,
        topic,
        8,
        5,
      ),
    ),
  ...[
    [
      "Mỗi ngày một nét chữ",
      "Mỗi nét chữ hôm nay sẽ giúp bàn tay ngày mai khéo léo hơn.",
      "Kiên trì",
      "Mỗi lần em ngồi xuống luyện gõ hay tập viết đều góp phần làm bàn tay quen việc.",
    ],
    [
      "Một câu hỏi nhỏ",
      "Một câu hỏi nhỏ cũng có thể mở đầu một chuyến khám phá dài.",
      "Học hỏi",
      "Khi tò mò, em hãy mạnh dạn hỏi. Câu trả lời có thể dẫn em tới điều thú vị khác.",
    ],
    [
      "Chỗ ngồi bên cạnh",
      "Một chỗ ngồi em nhường có thể trở thành chỗ một tình bạn bắt đầu.",
      "Tình bạn",
      "Mời bạn ngồi cạnh là một cách giản dị để hai người làm quen.",
    ],
    [
      "Nói lời cảm ơn",
      "Lời cảm ơn nhỏ như hạt mầm, nhưng có thể nở hoa trong lòng người nghe.",
      "Biết ơn",
      "Nói lời cảm ơn cho người giúp em biết rằng em nhận ra và trân trọng điều họ làm.",
    ],
  ].map(([title, text, topic, meaning], index) => ({
    ...entry("proverb", proverbRows.length + index, title, text, topic, 4, 7),
    meaning,
  })),
];
