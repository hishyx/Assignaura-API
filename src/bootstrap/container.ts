import { RequestHandler } from "express";
import CreateAcademicYear from "../modules/academic-year/application/use-cases/CreateAcademicYear.js";
import EditAcademicYear from "../modules/academic-year/application/use-cases/EditAcademicYear.js";
import GetAcademicYears from "../modules/academic-year/application/use-cases/GetAcademicYears.js";
import AcademicYearRepository from "../modules/academic-year/infrastructure/repositories/AcademicYearRepository.js";
import AcademicYearController from "../modules/academic-year/presentation/controllers/AcademicYearController.js";
import academicYearRoutesFactory from "../modules/academic-year/presentation/routes/academicYearRoutes.js";
import { GetInfrastructureHealth } from "../modules/analytics/application/use-cases/GetInfrastructureHealth.js";
import { GetPlatformAnalytics } from "../modules/analytics/application/use-cases/GetPlatformAnalytics.js";
import { GetSchoolAnalytics } from "../modules/analytics/application/use-cases/GetSchoolAnalytics.js";
import { GetStudentAnalytics } from "../modules/analytics/application/use-cases/GetStudentAnalytics.js";
import { GetTeacherAnalytics } from "../modules/analytics/application/use-cases/GetTeacherAnalytics.js";
import { AnalyticsController } from "../modules/analytics/presentation/controllers/AnalyticsController.js";
import analyticsRoutesFactory from "../modules/analytics/presentation/routes/analyticsRoutes.js";
import CreateAssignment from "../modules/assignment/application/use-cases/CreateAssignment.js";
import EditAssignment from "../modules/assignment/application/use-cases/EditAssignment.js";
import EvaluateSubmission from "../modules/assignment/application/use-cases/EvaluateSubmission.js";
import GetAssignmentAttachmentUrl from "../modules/assignment/application/use-cases/GetAssignmentAttachmentUrl.js";
import GetAssignmentById from "../modules/assignment/application/use-cases/GetAssignmentById.js";
import GetAssignments from "../modules/assignment/application/use-cases/GetAssignments.js";
import GetAssignmentSubmissions from "../modules/assignment/application/use-cases/GetAssignmentSubmissions.js";
import GetEvaluationAttachmentUrl from "../modules/assignment/application/use-cases/GetEvaluationAttachmentUrl.js";
import GetStudentAssignmentById from "../modules/assignment/application/use-cases/GetStudentAssignmentById.js";
import GetStudentAssignments from "../modules/assignment/application/use-cases/GetStudentAssignments.js";
import GetSubmissionAttachmentUrl from "../modules/assignment/application/use-cases/GetSubmissionAttachmentUrl.js";
import SubmitAssignment from "../modules/assignment/application/use-cases/SubmitAssignment.js";
import GetClassroomAttendance from "../modules/attendance/application/use-cases/GetClassroomAttendance.js";
import GetStudentAttendance from "../modules/attendance/application/use-cases/GetStudentAttendance.js";
import MarkAttendance from "../modules/attendance/application/use-cases/MarkAttendance.js";
import AttendanceRepository from "../modules/attendance/infrastructure/repositories/AttendanceRepository.js";
import AttendanceController from "../modules/attendance/presentation/controllers/AttendanceController.js";
import attendanceRoutesFactory from "../modules/attendance/presentation/routes/attendanceRoutes.js";
import AssignmentRepository from "../modules/assignment/infrastructure/repositories/AssignmentRepository.js";
import AssignmentController from "../modules/assignment/presentation/controllers/AssignmentController.js";
import assignmentRoutesFactory from "../modules/assignment/presentation/routes/assignmentRoutes.js";
import CreateClassroom from "../modules/classroom/application/use-cases/CreateClassroom.js";
import DeleteClassroom from "../modules/classroom/application/use-cases/DeleteClassroom.js";
import EditClassroom from "../modules/classroom/application/use-cases/EditClassroom.js";
import GetClassroomById from "../modules/classroom/application/use-cases/GetClassroomById.js";
import GetClassrooms from "../modules/classroom/application/use-cases/GetClassrooms.js";
import ClassroomRepository from "../modules/classroom/infrastructure/repositories/ClassroomRepository.js";
import ClassroomController from "../modules/classroom/presentation/controllers/ClassroomController.js";
import classroomRoutesFactory from "../modules/classroom/presentation/routes/classroomRoutes.js";
import CreatePortion from "../modules/portion/application/use-cases/CreatePortion.js";
import EditPortion from "../modules/portion/application/use-cases/EditPortion.js";
import GetPortionById from "../modules/portion/application/use-cases/GetPortionById.js";
import GetPortions from "../modules/portion/application/use-cases/GetPortions.js";
import PortionRepository from "../modules/portion/infrastructure/repositories/PortionRepository.js";
import PortionController from "../modules/portion/presentation/controllers/PortionController.js";
import portionRoutesFactory from "../modules/portion/presentation/routes/portionRoutes.js";
import DeleteGalleryImage from "../modules/gallery/application/use-cases/DeleteGalleryImage.js";
import GetGalleryUploadById from "../modules/gallery/application/use-cases/GetGalleryUploadById.js";
import GetGalleryUploads from "../modules/gallery/application/use-cases/GetGalleryUploads.js";
import UploadGalleryImage from "../modules/gallery/application/use-cases/UploadGalleryImage.js";
import GalleryRepository from "../modules/gallery/infrastructure/repositories/GalleryRepository.js";
import GalleryController from "../modules/gallery/presentation/controllers/GalleryController.js";
import galleryRoutesFactory from "../modules/gallery/presentation/routes/galleryRoutes.js";
import AddToAccountCenter from "../modules/identity/application/use-cases/AddToAccountCenter.js";
import CreateUser from "../modules/identity/application/use-cases/CreateUser.js";
import DeleteUser from "../modules/identity/application/use-cases/DeleteUser.js";
import EditUser from "../modules/identity/application/use-cases/EditUser.js";
import GetAccountCenter from "../modules/identity/application/use-cases/GetAccountCenter.js";
import GetMe from "../modules/identity/application/use-cases/GetMe.js";
import GetUserById from "../modules/identity/application/use-cases/GetUserById.js";
import GetUsers from "../modules/identity/application/use-cases/GetUsers.js";
import LoginUser from "../modules/identity/application/use-cases/LoginUser.js";
import RemoveFromAccountCenter from "../modules/identity/application/use-cases/RemoveFromAccountCenter.js";
import SwitchAccount from "../modules/identity/application/use-cases/SwitchAccount.js";
import UpdateAccountCenterPrivacy from "../modules/identity/application/use-cases/UpdateAccountCenterPrivacy.js";
import SendOtp from "../modules/identity/application/use-cases/SendOtp.js";
import VerifyOtp from "../modules/identity/application/use-cases/VerifyOtp.js";
import UserRepository from "../modules/identity/infrastructure/repositories/UserRepository.js";
import JWTTokenServices from "../modules/identity/infrastructure/services/jwt.js";
import AuthController from "../modules/identity/presentation/controllers/AuthController.js";
import UserController from "../modules/identity/presentation/controllers/UserController.js";
import authRoutesFactory from "../modules/identity/presentation/routes/authRoute.js";
import userRoutesFactory from "../modules/identity/presentation/routes/userRoutes.js";
import { CreateSchool } from "../modules/school/application/use-cases/createSchool.js";
import { CreateSchoolRequest } from "../modules/school/application/use-cases/createSchoolRequest.js";
import { DeleteSchool } from "../modules/school/application/use-cases/deleteSchool.js";
import { EditSchool } from "../modules/school/application/use-cases/editSchool.js";
import { GetAllSchools } from "../modules/school/application/use-cases/getAllSchools.js";
import { GetSchoolInfo } from "../modules/school/application/use-cases/getSchoolInfo.js";
import { GetSchoolRequests } from "../modules/school/application/use-cases/getSchoolRequests.js";
import SchoolRepository from "../modules/school/infrastructure/repositories/SchoolRepository.js";
import { SchoolController } from "../modules/school/presentation/controllers/schoolControllers.js";
import schoolRoutesFactory from "../modules/school/presentation/routes/schoolRoutes.js";
import CreateSubject from "../modules/subject/application/use-cases/CreateSubject.js";
import DeleteSubject from "../modules/subject/application/use-cases/DeleteSubject.js";
import EditSubject from "../modules/subject/application/use-cases/EditSubject.js";
import GetSubjects from "../modules/subject/application/use-cases/GetSubjects.js";
import SubjectRepository from "../modules/subject/infrastructure/repositories/SubjectRepository.js";
import SubjectController from "../modules/subject/presentation/controllers/SubjectController.js";
import subjectRoutesFactory from "../modules/subject/presentation/routes/subjectRoutes.js";
import CreateTeachingAssignment from "../modules/teaching-assignment/application/use-cases/CreateTeachingAssignment.js";
import DeleteTeachingAssignment from "../modules/teaching-assignment/application/use-cases/DeleteTeachingAssignment.js";
import EditTeachingAssignment from "../modules/teaching-assignment/application/use-cases/EditTeachingAssignment.js";
import GetTeachingAssignments from "../modules/teaching-assignment/application/use-cases/GetTeachingAssignments.js";
import TeachingAssignmentRepository from "../modules/teaching-assignment/infrastructure/repositories/TeachingAssignmentRepository.js";
import TeachingAssignmentController from "../modules/teaching-assignment/presentation/controllers/TeachingAssignmentController.js";
import teachingAssignmentRoutesFactory from "../modules/teaching-assignment/presentation/routes/teachingAssignmentRoutes.js";
import CreateTimeTableEntry from "../modules/timetable/application/use-cases/CreateTimeTableEntry.js";
import CreateTimeTableTemplate from "../modules/timetable/application/use-cases/CreateTimeTableTemplate.js";
import DeleteTimeTableTemplate from "../modules/timetable/application/use-cases/DeleteTimeTableTemplate.js";
import EditTimeTableTemplate from "../modules/timetable/application/use-cases/EditTimeTableTemplate.js";
import GetClassroomTimeTableEntries from "../modules/timetable/application/use-cases/GetClassroomTimeTableEntries.js";
import GetMyTimeTable from "../modules/timetable/application/use-cases/GetMyTimeTable.js";
import GetSchoolOffDays from "../modules/timetable/application/use-cases/GetSchoolOffDays.js";
import GetTimeTableTemplateById from "../modules/timetable/application/use-cases/GetTimeTableTemplateById.js";
import GetTimeTableTemplates from "../modules/timetable/application/use-cases/GetTimeTableTemplates.js";
import TimetableRepository from "../modules/timetable/infrastructure/repositories/TimetableRepository.js";
import TimetableController from "../modules/timetable/presentation/controllers/TimetableController.js";
import timetableRoutesFactory from "../modules/timetable/presentation/routes/timetableRoutes.js";
import { IStorageProvider } from "../shared/application/interfaces/IStorageProvider.js";
import BcryptServices from "../shared/infrastructure/services/bcrypt.js";
import ImageUploadService from "../shared/infrastructure/services/cloudinaryUploader.js";
import FilebaseStorageService from "../shared/infrastructure/services/filebaseStorageService.js";
import { AuthMiddlewares } from "../shared/presentation/middlewares/authMiddleware.js";
import {
  ALLOWED_ATTACHMENT_MIME_TYPES,
  fileUploadFactory,
} from "../shared/presentation/middlewares/fileUpload.js";

const userRepository = new UserRepository();
const schoolRepo = new SchoolRepository();
const classroomRepository = new ClassroomRepository();
const subjectRepository = new SubjectRepository();
const teachingAssignmentRepository = new TeachingAssignmentRepository();
const academicYearRepository = new AcademicYearRepository();
const assignmentRepository = new AssignmentRepository();
const timetableRepository = new TimetableRepository();
const attendanceRepository = new AttendanceRepository();
const galleryRepository = new GalleryRepository();
const portionRepository = new PortionRepository();
const bcryptHashingService = new BcryptServices();
const jwtServices = new JWTTokenServices();
const imageUploaderService = new ImageUploadService();
export const storageService: IStorageProvider = new FilebaseStorageService();

export const authMiddleware = new AuthMiddlewares(jwtServices, userRepository);

const imageUploaderMiddleware = fileUploadFactory(
  ["image/jpeg", "image/png", "image/webp"],
  "Only JPEG, PNG and WEBP images are allowed",
  2,
);

const attachmentUploaderMiddleware = fileUploadFactory(
  ALLOWED_ATTACHMENT_MIME_TYPES,
  "Only JPEG, PNG, WEBP, PDF, and audio files are allowed",
  5,
  10 * 1024 * 1024,
);

const loginUser = new LoginUser(
  userRepository,
  bcryptHashingService,
  jwtServices,
);
const getMe = new GetMe(userRepository);
const getUsers = new GetUsers(userRepository);
const getUserById = new GetUserById(userRepository);
const createUser = new CreateUser(
  userRepository,
  bcryptHashingService,
  imageUploaderService,
);
const editUser = new EditUser(
  userRepository,
  bcryptHashingService,
  imageUploaderService,
);
const deleteUser = new DeleteUser(userRepository);
const getAccountCenter = new GetAccountCenter(userRepository);
const addToAccountCenter = new AddToAccountCenter(
  userRepository,
  bcryptHashingService,
);
const switchAccount = new SwitchAccount(userRepository, jwtServices);
const removeFromAccountCenter = new RemoveFromAccountCenter(userRepository);
const updateAccountCenterPrivacy = new UpdateAccountCenterPrivacy(
  userRepository,
);
const sendOtp = new SendOtp();
const verifyOtp = new VerifyOtp();
const getPlatformAnalytics = new GetPlatformAnalytics(
  userRepository,
  schoolRepo,
);
export const getInfrastructureHealth = new GetInfrastructureHealth();
const getSchoolAnalytics = new GetSchoolAnalytics(
  userRepository,
  classroomRepository,
);
const getTeacherAnalytics = new GetTeacherAnalytics(
  teachingAssignmentRepository,
);
const getStudentAnalytics = new GetStudentAnalytics(assignmentRepository);
const getClassrooms = new GetClassrooms(classroomRepository);
const getClassroomById = new GetClassroomById(classroomRepository);
const createClassroom = new CreateClassroom(classroomRepository);
const editClassroom = new EditClassroom(classroomRepository);
const deleteClassroom = new DeleteClassroom(classroomRepository);
const getSubjects = new GetSubjects(subjectRepository);
const createSubject = new CreateSubject(subjectRepository);
const editSubject = new EditSubject(subjectRepository);
const deleteSubject = new DeleteSubject(subjectRepository);
const getTeachingAssignments = new GetTeachingAssignments(
  teachingAssignmentRepository,
);
const createTeachingAssignment = new CreateTeachingAssignment(
  teachingAssignmentRepository,
);
const editTeachingAssignment = new EditTeachingAssignment(
  teachingAssignmentRepository,
);
const deleteTeachingAssignment = new DeleteTeachingAssignment(
  teachingAssignmentRepository,
);
const getAcademicYears = new GetAcademicYears(academicYearRepository);
const createAcademicYear = new CreateAcademicYear(academicYearRepository);
const editAcademicYear = new EditAcademicYear(academicYearRepository);
const getAssignments = new GetAssignments(assignmentRepository);
const getAssignmentById = new GetAssignmentById(assignmentRepository);
const createAssignment = new CreateAssignment(
  assignmentRepository,
  storageService,
);
const editAssignment = new EditAssignment(assignmentRepository, storageService);
const getStudentAssignments = new GetStudentAssignments(assignmentRepository);
const getStudentAssignmentById = new GetStudentAssignmentById(
  assignmentRepository,
);
const getAssignmentAttachmentUrl = new GetAssignmentAttachmentUrl(
  assignmentRepository,
  storageService,
);
const submitAssignment = new SubmitAssignment(
  assignmentRepository,
  storageService,
);
const getAssignmentSubmissions = new GetAssignmentSubmissions(
  assignmentRepository,
);
const getSubmissionAttachmentUrl = new GetSubmissionAttachmentUrl(
  assignmentRepository,
  storageService,
);
const evaluateSubmission = new EvaluateSubmission(
  assignmentRepository,
  storageService,
);
const getEvaluationAttachmentUrl = new GetEvaluationAttachmentUrl(
  assignmentRepository,
  storageService,
);
const getClassroomAttendance = new GetClassroomAttendance(attendanceRepository);
const getStudentAttendance = new GetStudentAttendance(attendanceRepository);
const markAttendance = new MarkAttendance(attendanceRepository);
const uploadGalleryImage = new UploadGalleryImage(
  galleryRepository,
  imageUploaderService,
);
const getGalleryUploads = new GetGalleryUploads(galleryRepository);
const getGalleryUploadById = new GetGalleryUploadById(galleryRepository);
const deleteGalleryImage = new DeleteGalleryImage(
  galleryRepository,
  imageUploaderService,
);
const createPortion = new CreatePortion(portionRepository, storageService);
const editPortion = new EditPortion(portionRepository, storageService);
const getPortions = new GetPortions(portionRepository, storageService);
const getPortionById = new GetPortionById(portionRepository, storageService);
const createSchool = new CreateSchool(
  schoolRepo,
  userRepository,
  bcryptHashingService,
  imageUploaderService,
);
const getSchoolInfo = new GetSchoolInfo(schoolRepo);
const getAllSchools = new GetAllSchools(schoolRepo);
const deleteSchool = new DeleteSchool(schoolRepo);
const createSchoolRequest = new CreateSchoolRequest(schoolRepo);
const getSchoolRequests = new GetSchoolRequests(schoolRepo);
const editSchool = new EditSchool(
  schoolRepo,
  userRepository,
  bcryptHashingService,
  imageUploaderService,
);

const authController = new AuthController(loginUser, sendOtp, verifyOtp);
const userController = new UserController(
  getMe,
  getUsers,
  getUserById,
  createUser,
  editUser,
  deleteUser,
  getAccountCenter,
  addToAccountCenter,
  switchAccount,
  removeFromAccountCenter,
  updateAccountCenterPrivacy,
);
export const schoolController = new SchoolController(
  createSchool,
  getSchoolInfo,
  getAllSchools,
  editSchool,
  deleteSchool,
  createSchoolRequest,
  getSchoolRequests,
);
const analyticsController = new AnalyticsController(
  getPlatformAnalytics,
  getSchoolAnalytics,
  getTeacherAnalytics,
  getStudentAnalytics,
  getInfrastructureHealth,
);
const classroomController = new ClassroomController(
  getClassrooms,
  getClassroomById,
  createClassroom,
  editClassroom,
  deleteClassroom,
);
const subjectController = new SubjectController(
  getSubjects,
  createSubject,
  editSubject,
  deleteSubject,
);
const teachingAssignmentController = new TeachingAssignmentController(
  getTeachingAssignments,
  createTeachingAssignment,
  editTeachingAssignment,
  deleteTeachingAssignment,
);
const academicYearController = new AcademicYearController(
  getAcademicYears,
  createAcademicYear,
  editAcademicYear,
);
const assignmentController = new AssignmentController(
  getAssignments,
  getAssignmentById,
  createAssignment,
  editAssignment,
  getStudentAssignments,
  getStudentAssignmentById,
  getAssignmentAttachmentUrl,
  submitAssignment,
  getAssignmentSubmissions,
  getSubmissionAttachmentUrl,
  evaluateSubmission,
  getEvaluationAttachmentUrl,
);
const getTimeTableTemplates = new GetTimeTableTemplates(timetableRepository);
const getTimeTableTemplateById = new GetTimeTableTemplateById(
  timetableRepository,
);
const createTimeTableTemplate = new CreateTimeTableTemplate(
  timetableRepository,
);
const editTimeTableTemplate = new EditTimeTableTemplate(timetableRepository);
const deleteTimeTableTemplate = new DeleteTimeTableTemplate(
  timetableRepository,
);
const getClassroomTimeTableEntries = new GetClassroomTimeTableEntries(
  timetableRepository,
);
const getMyTimeTable = new GetMyTimeTable(timetableRepository);
const getSchoolOffDays = new GetSchoolOffDays(timetableRepository);
const createTimeTableEntry = new CreateTimeTableEntry(timetableRepository);
const timetableController = new TimetableController(
  getTimeTableTemplates,
  getTimeTableTemplateById,
  createTimeTableTemplate,
  editTimeTableTemplate,
  deleteTimeTableTemplate,
  getClassroomTimeTableEntries,
  getMyTimeTable,
  getSchoolOffDays,
  createTimeTableEntry,
);
const attendanceController = new AttendanceController(
  getClassroomAttendance,
  getStudentAttendance,
  markAttendance,
);
const galleryController = new GalleryController(
  uploadGalleryImage,
  getGalleryUploads,
  getGalleryUploadById,
  deleteGalleryImage,
);
const portionController = new PortionController(
  createPortion,
  editPortion,
  getPortions,
  getPortionById,
);

export const createAuthRoutes = (loginRequestLimiter: RequestHandler) =>
  authRoutesFactory(authController, loginRequestLimiter);
export const userRoutes = userRoutesFactory(
  userController,
  authMiddleware,
  imageUploaderMiddleware,
);
export const schoolRoutes = schoolRoutesFactory(
  schoolController,
  authMiddleware,
  imageUploaderMiddleware,
);
export const analyticsRoutes = analyticsRoutesFactory(
  analyticsController,
  authMiddleware,
);
export const classroomRoutes = classroomRoutesFactory(
  classroomController,
  authMiddleware,
);
export const subjectRoutes = subjectRoutesFactory(
  subjectController,
  authMiddleware,
);
export const teachingAssignmentRoutes = teachingAssignmentRoutesFactory(
  teachingAssignmentController,
  authMiddleware,
);
export const academicYearRoutes = academicYearRoutesFactory(
  academicYearController,
  authMiddleware,
);
export const assignmentRoutes = assignmentRoutesFactory(
  assignmentController,
  authMiddleware,
  attachmentUploaderMiddleware,
);
export const timetableRoutes = timetableRoutesFactory(
  timetableController,
  authMiddleware,
);
export const attendanceRoutes = attendanceRoutesFactory(
  attendanceController,
  authMiddleware,
);
export const galleryRoutes = galleryRoutesFactory(
  galleryController,
  authMiddleware,
  imageUploaderMiddleware,
);
export const portionRoutes = portionRoutesFactory(
  portionController,
  authMiddleware,
  attachmentUploaderMiddleware,
);
