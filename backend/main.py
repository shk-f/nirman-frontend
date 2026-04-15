from fastapi import FastAPI, HTTPException, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Literal
from datetime import datetime, timedelta
from enum import Enum
import uuid

app = FastAPI(
    title='GrievanceFlow API',
    description='Backend for grievance intake, authentication, complaint tracking, and analytics.',
)

origins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:8000',
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


class Role(str, Enum):
    citizen = 'citizen'
    admin = 'admin'


class Status(str, Enum):
    pending = 'pending'
    in_progress = 'in_progress'
    resolved = 'resolved'


class Priority(str, Enum):
    low = 'low'
    medium = 'medium'
    high = 'high'
    critical = 'critical'


class UpdateEntry(BaseModel):
    date: datetime
    message: str


class UserBase(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: Role


class CitizenPayload(BaseModel):
    name: str = Field(..., min_length=3)
    email: EmailStr
    phone: str = Field(..., min_length=10)
    city: str = Field(..., min_length=2)
    pinCode: str = Field(..., min_length=4)
    password: str = Field(..., min_length=6)


class LoginPayload(BaseModel):
    identifier: str
    password: str


class ComplaintPayload(BaseModel):
    title: str = Field(..., min_length=10)
    description: str = Field(..., min_length=20)
    category: str = 'other'
    pinCode: Optional[str] = None
    location: Optional[str] = None
    locationType: Literal['manual', 'pin'] = 'manual'
    citizenName: str = 'Anonymous'
    citizenEmail: EmailStr = 'anonymous@example.com'
    citizenPhone: Optional[str] = None
    source: Optional[str] = 'web'
    attachments: Optional[List[str]] = []


class ComplaintUpdatePayload(BaseModel):
    status: Optional[Status]
    priority: Optional[Priority]
    department: Optional[str]
    assignedTo: Optional[str]
    riskLevel: Optional[Priority]


class ComplaintUpdateMessagePayload(BaseModel):
    message: str = Field(..., min_length=1)


users = [
    {
        'id': 'ADM001',
        'name': 'Government Admin',
        'email': 'admin@govt.in',
        'role': Role.admin,
        'password': 'admin123',
        'employeeId': 'ADMIN001',
        'department': 'administration',
    },
    {
        'id': 'USR001',
        'name': 'Raj Kumar',
        'email': 'raj@example.com',
        'role': Role.citizen,
        'password': 'citizen123',
        'phone': '9876543210',
        'city': 'Mumbai',
        'pinCode': '400001',
    },
]

complaints = [
    {
        'id': '#GF2024001',
        'title': 'Broken streetlight on Main Road',
        'description': 'The streetlight near the bus stand is broken for 3 weeks causing safety issues.',
        'category': 'roads',
        'status': Status.in_progress,
        'priority': Priority.high,
        'createdAt': datetime(2024, 1, 15, 9, 0),
        'updatedAt': datetime(2024, 1, 18, 15, 0),
        'location': 'Main Road, Mumbai',
        'pinCode': '400001',
        'locationType': 'manual',
        'citizenId': 'USR001',
        'citizenName': 'Raj Kumar',
        'citizenPhone': '9876543210',
        'citizenEmail': 'raj@example.com',
        'source': 'web',
        'department': 'roads',
        'assignedTo': 'Amit Singh',
        'resolutionDeadline': datetime(2024, 2, 15, 9, 0),
        'estimatedResolution': datetime(2024, 1, 25, 9, 0),
        'updates': [
            {'date': datetime(2024, 1, 15, 9, 0), 'message': 'Complaint received and registered in the system.'},
            {'date': datetime(2024, 1, 16, 11, 0), 'message': 'Assigned to Roads Department for inspection.'},
            {'date': datetime(2024, 1, 18, 15, 0), 'message': 'Field team inspected the site.'},
        ],
        'attachments': ['streetlight.jpeg'],
    },
    {
        'id': '#GF2024002',
        'title': 'Water supply disruption in residential area',
        'description': 'No water supply since yesterday. Affecting 50+ families in the sector.',
        'category': 'water',
        'status': Status.in_progress,
        'priority': Priority.critical,
        'createdAt': datetime(2024, 1, 17, 8, 30),
        'updatedAt': datetime(2024, 1, 17, 12, 0),
        'location': 'Sector 5, Delhi',
        'pinCode': '110001',
        'locationType': 'pin',
        'citizenId': 'USR002',
        'citizenName': 'Priya Sharma',
        'citizenPhone': '9876543211',
        'citizenEmail': 'priya@example.com',
        'source': 'web',
        'department': 'water',
        'assignedTo': 'Ramesh Patel',
        'resolutionDeadline': datetime(2024, 1, 19, 8, 30),
        'estimatedResolution': datetime(2024, 1, 18, 8, 30),
        'updates': [
            {'date': datetime(2024, 1, 17, 8, 30), 'message': 'Emergency water disruption complaint received.'},
            {'date': datetime(2024, 1, 17, 12, 0), 'message': 'Regional team alerted for immediate action.'},
        ],
        'attachments': [],
    },
    {
        'id': '#GF2024003',
        'title': 'Overflowing garbage bins in market area',
        'description': 'Garbage bins are overflowing for days, creating unhygienic conditions.',
        'category': 'sanitation',
        'status': Status.pending,
        'priority': Priority.medium,
        'createdAt': datetime(2024, 1, 16, 14, 0),
        'updatedAt': datetime(2024, 1, 16, 14, 0),
        'location': 'Central Market, Bangalore',
        'pinCode': '560001',
        'locationType': 'manual',
        'citizenId': 'USR003',
        'citizenName': 'Vikram Das',
        'citizenPhone': '9876543212',
        'citizenEmail': 'vikram@example.com',
        'source': 'twitter',
        'department': 'sanitation',
        'assignedTo': None,
        'resolutionDeadline': datetime(2024, 1, 22, 14, 0),
        'estimatedResolution': None,
        'updates': [
            {'date': datetime(2024, 1, 16, 14, 0), 'message': 'Complaint received through Twitter.'},
        ],
        'attachments': ['overflow.jpeg'],
    },
    {
        'id': '#GF2024004',
        'title': 'Traffic signal malfunction at intersection',
        'description': 'The traffic signal at XYZ intersection is stuck on red light.',
        'category': 'traffic',
        'status': Status.resolved,
        'priority': Priority.high,
        'createdAt': datetime(2024, 1, 10, 9, 0),
        'updatedAt': datetime(2024, 1, 14, 18, 0),
        'location': 'XYZ Intersection, Pune',
        'pinCode': '411001',
        'locationType': 'manual',
        'citizenId': 'USR004',
        'citizenName': 'Anjali Verma',
        'citizenPhone': '9876543213',
        'citizenEmail': 'anjali@example.com',
        'source': 'web',
        'department': 'traffic',
        'assignedTo': 'Suresh Kumar',
        'resolutionDeadline': datetime(2024, 1, 15, 9, 0),
        'estimatedResolution': datetime(2024, 1, 14, 9, 0),
        'updates': [
            {'date': datetime(2024, 1, 10, 9, 0), 'message': 'Complaint registered.'},
            {'date': datetime(2024, 1, 12, 10, 0), 'message': 'Repair team dispatched.'},
            {'date': datetime(2024, 1, 14, 18, 0), 'message': 'Signal repaired and cleared.'},
        ],
        'attachments': [],
    },
]

def generate_token() -> str:
    return str(uuid.uuid4())


def find_user(identifier: str):
    normalized = identifier.strip().lower()
    for user in users:
        if user['email'].lower() == normalized:
            return user
        if user.get('phone') == normalized:
            return user
        if user.get('employeeId', '').lower() == normalized:
            return user
    return None


def get_priority(description: str, category: str) -> Priority:
    text = description.lower()
    if 'urgent' in text or 'emergency' in text or category in ['water', 'electricity', 'traffic', 'safety']:
        return Priority.critical if category in ['water', 'electricity', 'safety'] else Priority.high
    if category in ['sanitation', 'roads']:
        return Priority.medium
    return Priority.low


def deadline_for(priority: Priority) -> datetime:
    if priority == Priority.critical:
        return datetime.utcnow() + timedelta(days=2)
    if priority == Priority.high:
        return datetime.utcnow() + timedelta(days=4)
    if priority == Priority.medium:
        return datetime.utcnow() + timedelta(days=7)
    return datetime.utcnow() + timedelta(days=10)


def complaint_response(complaint: dict) -> dict:
    return {
        **complaint,
        'createdAt': complaint['createdAt'].isoformat(),
        'updatedAt': complaint['updatedAt'].isoformat(),
        'resolutionDeadline': complaint['resolutionDeadline'].isoformat() if complaint.get('resolutionDeadline') else None,
        'estimatedResolution': complaint['estimatedResolution'].isoformat() if complaint.get('estimatedResolution') else None,
        'updates': [
            {'date': update['date'].isoformat(), 'message': update['message']} for update in complaint.get('updates', [])
        ],
    }


@app.post('/api/auth/register')
def register_citizen(payload: CitizenPayload):
    email = payload.email.lower()
    phone = payload.phone.strip()
    for user in users:
        if user['email'].lower() == email or user.get('phone') == phone:
            raise HTTPException(status_code=400, detail='A user already exists with this email or phone.')

    new_user = {
        'id': f'USR{len(users) + 1:03d}',
        'name': payload.name,
        'email': email,
        'phone': phone,
        'city': payload.city,
        'pinCode': payload.pinCode,
        'role': Role.citizen,
        'password': payload.password,
    }
    users.append(new_user)
    return {
        'success': True,
        'data': {k: v for k, v in new_user.items() if k != 'password'},
        'message': 'Registration completed. Please log in using your credentials.',
    }


@app.post('/api/auth/login')
def login(payload: LoginPayload):
    user = find_user(payload.identifier)
    if user is None:
        raise HTTPException(status_code=404, detail='User not found. Please register first.')
    if user['password'] != payload.password:
        raise HTTPException(status_code=401, detail='Invalid credentials. Please check your password.')

    return {
        'success': True,
        'data': {k: v for k, v in user.items() if k != 'password'},
        'token': generate_token(),
    }


@app.get('/api/complaints')
def get_complaints(
    status: Optional[Status] = Query(None),
    priority: Optional[Priority] = Query(None),
    category: Optional[str] = Query(None),
    citizenEmail: Optional[EmailStr] = Query(None),
    search: Optional[str] = Query(None),
    sortBy: Optional[Literal['priority', 'date']] = Query('priority'),
):
    filtered = complaints.copy()
    if status:
        filtered = [c for c in filtered if c['status'] == status]
    if priority:
        filtered = [c for c in filtered if c['priority'] == priority]
    if category:
        filtered = [c for c in filtered if c['category'] == category]
    if citizenEmail:
        filtered = [c for c in filtered if c['citizenEmail'].lower() == citizenEmail.lower()]
    if search:
        term = search.lower()
        filtered = [c for c in filtered if term in c['title'].lower() or term in c['description'].lower()]
    if sortBy == 'priority':
        order = {'critical': 0, 'high': 1, 'medium': 2, 'low': 3}
        filtered.sort(key=lambda item: order.get(item['priority'], 4))
    else:
        filtered.sort(key=lambda item: item['createdAt'], reverse=True)

    return {'success': True, 'data': [complaint_response(c) for c in filtered], 'total': len(filtered)}


@app.get('/api/complaints/{complaint_id}')
def get_complaint(complaint_id: str):
    complaint = next((c for c in complaints if c['id'] == complaint_id), None)
    if complaint is None:
        raise HTTPException(status_code=404, detail='Complaint not found.')
    return {'success': True, 'data': complaint_response(complaint)}


@app.post('/api/complaints')
def create_complaint(payload: ComplaintPayload):
    user = find_user(payload.citizenEmail)
    citizen_id = user['id'] if user else f'USR{len(users) + 1:03d}'
    priority = get_priority(payload.description, payload.category)
    now = datetime.utcnow()
    new_complaint = {
        'id': f'#GF{now.year}{len(complaints) + 1:03d}',
        'title': payload.title,
        'description': payload.description,
        'category': payload.category,
        'status': Status.pending,
        'priority': priority,
        'createdAt': now,
        'updatedAt': now,
        'location': payload.location or '',
        'pinCode': payload.pinCode or '',
        'locationType': payload.locationType,
        'citizenId': citizen_id,
        'citizenName': payload.citizenName,
        'citizenPhone': payload.citizenPhone,
        'citizenEmail': payload.citizenEmail.lower(),
        'source': payload.source,
        'department': None,
        'assignedTo': None,
        'resolutionDeadline': deadline_for(priority),
        'estimatedResolution': None,
        'updates': [
            {'date': now, 'message': 'Complaint received and registered in the platform.'},
        ],
        'attachments': payload.attachments or [],
    }
    complaints.append(new_complaint)
    return {'success': True, 'data': complaint_response(new_complaint)}


@app.put('/api/complaints/{complaint_id}')
def update_complaint(complaint_id: str, payload: ComplaintUpdatePayload):
    complaint = next((c for c in complaints if c['id'] == complaint_id), None)
    if complaint is None:
        raise HTTPException(status_code=404, detail='Complaint not found.')
    if payload.status:
        complaint['status'] = payload.status
        complaint['updates'].append({'date': datetime.utcnow(), 'message': f'Status changed to {payload.status}.'})
    if payload.priority:
        complaint['priority'] = payload.priority
    if payload.department:
        complaint['department'] = payload.department
    if payload.assignedTo:
        complaint['assignedTo'] = payload.assignedTo
    if payload.riskLevel:
        complaint['priority'] = payload.riskLevel
        complaint['updates'].append({'date': datetime.utcnow(), 'message': f'Risk updated to {payload.riskLevel}.'})
    complaint['updatedAt'] = datetime.utcnow()
    return {'success': True, 'data': complaint_response(complaint)}


@app.post('/api/complaints/{complaint_id}/updates')
def add_complaint_update(complaint_id: str, payload: ComplaintUpdateMessagePayload):
    complaint = next((c for c in complaints if c['id'] == complaint_id), None)
    if complaint is None:
        raise HTTPException(status_code=404, detail='Complaint not found.')
    complaint['updates'].append({'date': datetime.utcnow(), 'message': payload.message})
    complaint['updatedAt'] = datetime.utcnow()
    return {'success': True, 'data': complaint_response(complaint)}


@app.get('/api/complaints/{complaint_id}/timeline')
def get_complaint_timeline(complaint_id: str):
    complaint = next((c for c in complaints if c['id'] == complaint_id), None)
    if complaint is None:
        raise HTTPException(status_code=404, detail='Complaint not found.')
    timeline = [
        {'date': complaint['createdAt'].isoformat(), 'status': 'submitted', 'message': 'Complaint submitted.'},
        *[
            {'date': update['date'].isoformat(), 'status': complaint['status'], 'message': update['message']}
            for update in complaint['updates']
        ],
    ]
    return {'success': True, 'data': timeline}


@app.get('/api/stats')
def get_statistics():
    total_complaints = len(complaints)
    resolved = [c for c in complaints if c['status'] == Status.resolved]
    in_progress = [c for c in complaints if c['status'] == Status.in_progress]
    pending = [c for c in complaints if c['status'] == Status.pending]
    by_category = {}
    by_status = {}
    by_priority = {}
    for c in complaints:
        by_category[c['category']] = by_category.get(c['category'], 0) + 1
        by_status[c['status']] = by_status.get(c['status'], 0) + 1
        by_priority[c['priority']] = by_priority.get(c['priority'], 0) + 1
    average_resolution = None
    finished = [c for c in complaints if c['status'] == Status.resolved and c['estimatedResolution']]
    if finished:
        average_resolution = int(sum((c['updatedAt'] - c['createdAt']).days for c in finished) / len(finished))
    return {
        'success': True,
        'data': {
            'totalComplaints': total_complaints,
            'resolvedComplaints': len(resolved),
            'pendingComplaints': len(pending),
            'inProgressComplaints': len(in_progress),
            'criticalComplaints': by_priority.get(Priority.critical, 0),
            'byCategory': by_category,
            'byStatus': by_status,
            'byPriority': by_priority,
            'averageResolutionTime': average_resolution,
        },
    }


@app.get('/api/hotspots')
def get_hotspots():
    hotspots = {}
    for c in complaints:
        key = c['pinCode'] or c['location']
        if not key:
            continue
        item = hotspots.setdefault(key, {'location': c['location'], 'pinCode': c['pinCode'], 'count': 0, 'priority': c['priority']})
        item['count'] += 1
        priority_order = {'critical': 0, 'high': 1, 'medium': 2, 'low': 3}
        if priority_order[c['priority']] < priority_order[item['priority']]:
            item['priority'] = c['priority']
    return {'success': True, 'data': list(hotspots.values())}


@app.get('/api/departments')
def get_departments():
    departments = [
        {'id': 'water', 'name': 'Water Department'},
        {'id': 'electricity', 'name': 'Electricity Board'},
        {'id': 'roads', 'name': 'Roads & Infrastructure'},
        {'id': 'sanitation', 'name': 'Sanitation'},
        {'id': 'traffic', 'name': 'Traffic & Transport'},
        {'id': 'police', 'name': 'Public Safety'},
    ]
    return {'success': True, 'data': departments}
