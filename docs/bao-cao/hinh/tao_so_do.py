"""Generate report diagrams. Run from the repository root with Python and Pillow."""
from pathlib import Path
import math
import re
from PIL import Image, ImageDraw, ImageFont

ROOT = Path.cwd()
OUT = ROOT / 'docs/bao-cao/hinh'
OUT.mkdir(parents=True, exist_ok=True)
FONT = 'C:/Windows/Fonts/times.ttf'
BOLD = 'C:/Windows/Fonts/timesbd.ttf'

def font(size=29, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)

def wrapped(text, width, size=29):
    result = []
    for paragraph in text.split('\n'):
        line = ''
        for word in paragraph.split():
            trial = (line + ' ' + word).strip()
            if font(size).getlength(trial) > width and line:
                result.append(line)
                line = word
            else:
                line = trial
        result.append(line)
    return '\n'.join(result)

def label(draw, box, text, size=29, bold=False):
    x1,y1,x2,y2 = box
    text = wrapped(text,x2-x1-24,size)
    bounds = draw.multiline_textbbox((0,0),text,font=font(size,bold),spacing=7)
    draw.multiline_text(((x1+x2)/2,(y1+y2)/2),text,font=font(size,bold),anchor='mm',align='center',spacing=7,fill='#172436')

def arrow(draw,start,end,text='',size=25):
    draw.line([start,end],fill='#43556b',width=3)
    angle=math.atan2(end[1]-start[1],end[0]-start[0])
    tip=[end,(end[0]-17*math.cos(angle-.4),end[1]-17*math.sin(angle-.4)),(end[0]-17*math.cos(angle+.4),end[1]-17*math.sin(angle+.4))]
    draw.polygon(tip,fill='#43556b')
    if text:
        point=((start[0]+end[0])/2,(start[1]+end[1])/2-20)
        bounds=draw.textbbox(point,text,font=font(size),anchor='mm')
        draw.rectangle((bounds[0]-5,bounds[1]-3,bounds[2]+5,bounds[3]+3),fill='white')
        draw.text(point,text,font=font(size),anchor='mm',fill='#172436')

def canvas(title,width=2000,height=1200):
    img=Image.new('RGB',(width,height),'white')
    draw=ImageDraw.Draw(img)
    draw.text((width/2,45),title,font=font(39,True),anchor='mm',fill='#172436')
    return img,draw

def actor(draw,x,y,name):
    draw.ellipse((x-20,y,x+20,y+40),outline='#172436',width=3)
    draw.line([(x,y+40),(x,y+105)],fill='#172436',width=3)
    draw.line([(x-40,y+60),(x+40,y+60)],fill='#172436',width=3)
    draw.line([(x,y+105),(x-35,y+150)],fill='#172436',width=3)
    draw.line([(x,y+105),(x+35,y+150)],fill='#172436',width=3)
    draw.text((x,y+182),name,font=font(36),anchor='mm',fill='#172436')

def use_case():
    img,d=canvas('Các mục tiêu sử dụng của WritePath',2000,1450)
    d.rectangle((350,100,1620,1370),outline='#172436',width=3)
    d.text((400,130),'WritePath',font=font(34,True),fill='#172436')
    cases=[
        ('UC01 · Chọn chế độ và làm bài',670,260),
        ('UC02 · Nộp bài và nhận đánh giá AI',670,470),
        ('UC03 · Hội thoại và sửa bài',670,680),
        ('UC04 · Mua quyền lợi mô phỏng',670,890),
        ('UC05 · Gửi và theo dõi bài chấm',670,1100),
        ('UC07 · Giao và nộp bài trong nhóm khóa',1280,260),
        ('UC05 · Nhận, chấm và trả bài',1280,520),
        ('UC06 · Biên soạn, phản biện và xuất bản',1280,780),
        ('US27, US31 · Điều phối và cấp quyền',1280,1100),
    ]
    actor(d,150,500,'Người học')
    for idx in range(5):
        _,x,y=cases[idx];d.line([(195,570),(x-265,y)],fill='#7e8c9a',width=2)
    actor(d,1830,300,'Giảng viên')
    for idx in [5,6,7]:
        _,x,y=cases[idx];d.line([(1790,370),(x+265,y)],fill='#7e8c9a',width=2)
    actor(d,1830,1040,'Quản trị viên')
    d.line([(1790,1110),(1545,1100)],fill='#7e8c9a',width=2)
    d.line([(1790,1110),(1545,780)],fill='#7e8c9a',width=2)
    d.rectangle((20,850,300,980),outline='#43556b',width=3)
    label(d,(20,850,300,980),'«hệ thống ngoài»\nDịch vụ AI',34)
    for idx in [1,2]:
        _,x,y=cases[idx];d.line([(300,915),(x-265,y)],fill='#7e8c9a',width=2)
    d.line([(195,570),(315,174),(974,174),(974,260),(1015,260)],fill='#7e8c9a',width=2)
    for text,x,y in cases:
        d.ellipse((x-265,y-65,x+265,y+65),fill='#f5f7fa',outline='#43556b',width=3)
        label(d,(x-220,y-65,x+220,y+65),text,34)
    img.save(OUT/'use-case.png')

def architecture():
    img,d=canvas('Kiến trúc client–server và các dịch vụ ngoài',2000,1100)
    boxes=[(100,160,650,350,'Trình duyệt\nReact, TypeScript, Vite\napp → features → shared'),(800,160,1390,350,'NestJS API\nSession, guard, kiểm quyền\nAuth / Writing / Commerce / AI'),(800,590,1390,800,'MySQL 8.4\nPrisma Client\nNháp, phiên bản, job, lượt, điểm'),(1510,570,1930,790,'Dịch vụ LLM\nBộ chuyển đổi provider\nNghiệm thu ngoài còn mở'),(1510,160,1930,350,'SMTP\nKhôi phục mật khẩu\nNghiệm thu hộp thư ngoài'),(100,590,650,800,'Worker trong API\nJob có lease\nScoring → Explanation')]
    for x1,y1,x2,y2,text in boxes:
        d.rounded_rectangle((x1,y1,x2,y2),radius=14,fill='#f5f7fa',outline='#43556b',width=3)
        label(d,(x1,y1,x2,y2),text,37)
    arrow(d,(650,220),(800,220),'HTTP')
    arrow(d,(800,310),(650,310),'SSE / GET')
    arrow(d,(1100,350),(1100,590),'Đọc / ghi')
    arrow(d,(1390,240),(1510,240))
    arrow(d,(800,680),(650,680),'Nhận job')
    arrow(d,(650,750),(800,750),'Lưu kết quả')
    d.line([(375,800),(375,880),(1720,880)],fill='#43556b',width=3)
    d.text((1060,855),'Gọi provider',font=font(25),anchor='mm',fill='#172436')
    arrow(d,(1720,880),(1720,790))
    d.text((1000,970),'Khóa kết nối thuộc backend. PostgreSQL cũ được giữ trong repository.',font=font(30),anchor='mm',fill='#172436')
    img.save(OUT/'kien-truc.png')

def erd(name,title,nodes,edges):
    img,d=canvas(title,2000,1450)
    positions={}
    for i,(table,fields) in enumerate(nodes):
        col=i%3;row=i//3;x=70+col*650;y=150+row*390
        positions[table]=(x,y,x+560,y+280)
        d.rectangle(positions[table],fill='#f7f8fa',outline='#43556b',width=3)
        d.rectangle((x,y,x+560,y+53),fill='#e5eaf0')
        d.text((x+20,y+8),table,font=font(39,True),fill='#172436')
        d.multiline_text((x+20,y+65),wrapped(fields,520,37),font=font(37),fill='#172436',spacing=5)
    for a,b,card in edges:
        x1,y1,x2,y2=positions[a];u1,v1,u2,v2=positions[b]
        if y1==v1:
            start=(x2,y1+95) if u1>x1 else (x1,y1+95)
            end=(u1,v1+95) if u1>x1 else (u2,v1+95)
        else:
            start=((x1+x2)/2,y2) if v1>y1 else ((x1+x2)/2,y1)
            end=((u1+u2)/2,v1) if v1>y1 else ((u1+u2)/2,v2)
        arrow(d,start,end,card,34)
    d.text((1000,1390),'PK là khóa chính. FK là khóa ngoại. Xem từ điển để tra các liên kết xuyên nhóm.',font=font(27),anchor='mm',fill='#172436')
    img.save(OUT/(name+'.png'))

def sequence(name,title,participants,steps):
    height=240+len(steps)*180
    img,d=canvas(title,2000,height)
    xs=[150+i*1700/(len(participants)-1) for i in range(len(participants))]
    for x,text in zip(xs,participants):
        d.rectangle((x-125,100,x+125,180),fill='#e8edf3',outline='#43556b',width=2)
        label(d,(x-125,100,x+125,180),text,35,True)
        for y in range(185,height-30,25):d.line([(x,y),(x,y+13)],fill='#8393a4',width=2)
    for i,(a,b,text) in enumerate(steps):
        y=310+i*180
        text=str(i+1)+'. '+text
        if a==b:
            x=xs[a];d.line([(x,y),(x+85,y),(x+85,y+45),(x,y+45)],fill='#43556b',width=3)
            label(d,(x-290,y-135,x+290,y-8),text,37)
        else:
            left,right=sorted([xs[a],xs[b]])
            label(d,(left-30,y-135,right+30,y-5),text,37)
            arrow(d,(xs[a],y),(xs[b],y))
    img.save(OUT/(name+'.png'))

def full_erd():
    schemas='\n'.join(p.read_text(encoding='utf-8') for p in (ROOT/'backend/prisma/mysql').glob('*.prisma'))
    models={name:body for name,body in re.findall(r'model\s+(\w+)\s*\{(.*?)\n\}',schemas,re.S)}
    names={n:re.search(r'@@map\("([^"]+)"\)',b).group(1) for n,b in models.items()}
    result=['erDiagram']
    relations=[]
    for name,body in models.items():
        fk=set(re.findall(r'fields:\s*\[([^\]]+)\]',body))
        fkfields={x.strip() for group in fk for x in group.split(',')}
        result.append('  '+names[name]+' {')
        for field,kind,extra in re.findall(r'^\s*(\w+)\s+(\w+[?\[\]]*)([^\n]*)',body,re.M):
            plain=kind.rstrip('?[]')
            if plain in models:continue
            key=' PK' if '@id' in extra else ' FK' if field in fkfields else ''
            result.append('    '+plain+' '+field+key)
        result.append('  }')
        for field,target,extra in re.findall(r'^\s*(\w+)\s+(\w+)\??\s+([^\n]*@relation[^\n]*)',body,re.M):
            if target not in models or 'fields:' not in extra and 'fields :' not in extra:continue
            card='||--o|' if '@unique' in extra or '@id' in extra else '||--o{'
            relations.append(f'  {names[target]} {card} {names[name]} : "{field}"')
    result.extend(relations)
    (OUT/'erd-day-du.mmd').write_text('\n'.join(result),encoding='utf-8')

if __name__=='__main__':
    use_case();architecture();full_erd()
    erd('erd-viet','Mô hình quan hệ của quá trình viết',[
      ('questions','PK id'),('question_versions','PK id\nFK questionId\nUNIQUE questionId, versionNo'),('essays','PK id\nFK questionVersionId, learnerId\nFK assessmentSessionId'),
      ('drafts','PK/FK essayId\ntext, outline, revision'),('essay_versions','PK id\nFK essayId, parentVersionId\nUNIQUE essayId, versionNo'),('ai_jobs','PK id\nFK essayVersionId, ownerId\nFK conversationId, configId'),
      ('users','PK id\nUNIQUE email'),('ai_conversations','PK id\nFK essayId, essayVersionId\nUNIQUE essayId, contextKey'),('assessment_sessions','PK id\nFK learnerId\ndeadline, submittedAt')],
      [('questions','question_versions','1 → N'),('question_versions','essays','1 → N'),('essays','drafts','1 → 0..1'),('essays','essay_versions','1 → N'),('essay_versions','ai_jobs','1 → N'),('ai_conversations','ai_jobs','1 → N')])
    erd('erd-thuong-mai','Mô hình quan hệ của quyền học và chấm bài',[
      ('orders','PK id\nFK learnerId, productId\nUNIQUE learnerId, key'),('credit_grants','PK id\nFK/UNIQUE orderId\nremaining, expiresAt'),('credit_ledger','PK id\nFK grantId, reviewId\nUNIQUE eventKey'),
      ('enrollments','PK id\nFK/UNIQUE orderId\nFK groupId, learnerId'),('review_requests','PK id\nFK creditGrantId, essayVersionId\nFK assignedTeacherId'),('teacher_evaluations','PK/FK reviewId\nscores, evidence\npublishedAt'),
      ('course_groups','PK id\nFK teacherId'),('assignments','PK id\nFK groupId, questionVersionId\nUNIQUE groupId, week'),('assignment_submissions','PK id\nFK assignmentId, enrollmentId\nFK learnerId, essayVersionId')],
      [('orders','credit_grants','1 → 0..1'),('credit_grants','credit_ledger','1 → N'),('orders','enrollments','1 → 0..1'),('credit_grants','review_requests','1 → N'),('review_requests','teacher_evaluations','1 → 0..1'),('enrollments','assignment_submissions','1 → N'),('course_groups','assignments','1 → N'),('assignments','assignment_submissions','1 → N')])
    sequence('seq-login','Đăng nhập và phân luồng',['Người dùng','React','Auth API','MySQL'],[(0,1,'Nhập email và mật khẩu'),(1,2,'POST /auth/login'),(2,3,'Đọc user, kiểm trạng thái, xác minh scrypt'),(2,3,'Nếu hợp lệ, ghi session đã băm token'),(2,1,'Cookie và dữ liệu vai trò, hoặc lỗi 401'),(1,0,'Mở trang đích theo vai trò')])
    sequence('seq-draft','Lưu nháp có kiểm soát revision',['Người học','React','Writing API','MySQL'],[(0,1,'Viết và lưu nội dung'),(1,2,'PATCH text, outline, expectedRevision'),(2,3,'Kiểm chủ bài, quyền và deadline'),(2,3,'UPDATE với revision dự kiến, tăng revision'),(3,2,'Một dòng được cập nhật hoặc không khớp'),(2,1,'200 nháp đã lưu, hoặc 409 xung đột'),(1,0,'Báo trạng thái, cho xử lý bản server')])
    sequence('seq-chat','Hội thoại theo đoạn và ngữ cảnh',['React','AI API','MySQL','Provider'],[(0,1,'Mở context theo revision hoặc version'),(1,2,'Kiểm chủ bài, chế độ, đoạn trích, key'),(1,0,'Nếu thiếu cấu hình, trả 503 và giữ bài'),(1,2,'Nếu đủ điều kiện, lưu job và trả 202'),(1,3,'Worker gửi ngữ cảnh và câu hỏi'),(3,1,'Nội dung hoặc lỗi provider'),(1,2,'Lưu kết quả đúng job/context'),(1,0,'SSE snapshot hoặc GET phục hồi')])
    sequence('seq-grade','Đánh giá hai giai đoạn theo phiên bản',['React','AI worker','MySQL','Provider'],[(0,1,'Yêu cầu đánh giá phiên bản đã chốt'),(1,2,'Ghim version, prompt, rubric và cấu hình'),(1,3,'Scoring theo bốn tiêu chí'),(3,1,'Điểm, dẫn chứng và lý do'),(1,2,'Kiểm đầu ra, lưu scoring hợp lệ'),(1,3,'Explanation dùng điểm đã lưu'),(1,2,'Lưu giải thích hoặc trạng thái lỗi'),(1,0,'Đọc điểm, cho retry đúng phần lỗi')])
    sequence('seq-review','Gửi chấm và công bố kết quả',['Người học','Reviews API','MySQL','Giảng viên'],[(0,1,'Gửi version, nguồn lượt và key'),(1,2,'Transaction kiểm quyền, hạn và số dư'),(1,2,'Tạo review, trừ 1, ghi ledger rồi commit'),(1,0,'Trả mã và hạn, hoặc lỗi giữ dữ liệu'),(3,1,'Nhận bài, lưu nháp bốn điểm'),(1,2,'Lưu teacher_evaluations chưa công bố'),(3,1,'Công bố kết quả'),(1,2,'Ghi publishedAt và trạng thái returned'),(1,0,'Cho đọc đúng điểm của phiên bản đã gửi')])
