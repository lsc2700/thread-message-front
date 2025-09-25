import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ADMIN_PATH_INFO } from '@constants/storeInfoConstants'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Building, User, Lock, Eye, EyeOff } from 'lucide-react'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage
} from '@/components/ui/form'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAdminLogin } from '@/hooks/admin/useAdminLogin'
import { useRecoilValue } from 'recoil'
import { isAdminLoggedInSelector } from '@/recoil/adminAuth/atom'

const loginSchema = z.object({
  phone: z
    .string()
    .length(11, '전화번호는 11자리여야 합니다.')
    .regex(/^\d{11}$/, '숫자만 입력해주세요.'),
  password: z
    .string()
    .length(6, '비밀번호는 6자리여야 합니다.')
    .regex(/^\d{6}$/, '숫자만 입력해주세요.')
})

type LoginFormValues = z.infer<typeof loginSchema>

const AdminSignIn = () => {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const isLoggedIn = useRecoilValue(isAdminLoggedInSelector)
  const { signInAsync } = useAdminLogin()

  useEffect(() => {
    if (isLoggedIn) {
      navigate(ADMIN_PATH_INFO.ADMIN_HOME)
    }
  }, [])

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: '',
      password: ''
    }
  })

  const handleLogin = async (data: LoginFormValues) => {
    try {
      // 로그인 API 호출
      await signInAsync({
        uhpno: data.phone,
        upwd: data.password,
        pstore: ''
      })
    } catch (error: unknown) {
      console.error('일반 관리자 로그인 실패:', error)
    }
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4'>
      <div className='w-full max-w-md'>
        <Card className='shadow-xl bg-white border-gray-100'>
          <CardHeader className='text-center pb-6'>
            <div className='flex justify-center mb-4'>
              <Building className='w-12 h-12 text-blue-600' />
            </div>
            <CardTitle className='text-2xl font-bold text-gray-900'>
              관리자 로그인
            </CardTitle>
            <p className='text-gray-600 mt-2'>
              스터디카페 관리 시스템에 오신 것을 환영합니다
            </p>
          </CardHeader>

          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleLogin)}
                className='space-y-4'>
                {/* 휴대폰 번호 입력 */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='phone'
                    className='text-sm font-medium text-gray-700'>
                    휴대폰 번호
                  </Label>
                  <FormField
                    control={form.control}
                    name='phone'
                    render={({ field }) => (
                      <FormItem className='relative'>
                        <div className='relative'>
                          <User className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                          <FormControl>
                            <Input
                              {...field}
                              placeholder='휴대폰번호 11자리'
                              inputMode='numeric'
                              maxLength={11}
                              className='pl-10 h-12 text-base'
                              onKeyPress={(e) => {
                                if (!/[0-9]/.test(e.key)) {
                                  e.preventDefault()
                                }
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                  form.handleSubmit(handleLogin)()
                                }
                              }}
                              onChange={(e) => {
                                const value = e.target.value.replace(
                                  /[^0-9]/g,
                                  ''
                                )
                                field.onChange(value)
                              }}
                            />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* 비밀번호 입력 */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='password'
                    className='text-sm font-medium text-gray-700'>
                    비밀번호
                  </Label>
                  <FormField
                    control={form.control}
                    name='password'
                    render={({ field }) => (
                      <FormItem>
                        <div className='relative'>
                          <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                          <FormControl>
                            <Input
                              {...field}
                              type={showPassword ? 'text' : 'password'}
                              placeholder='비밀번호 6자리'
                              inputMode='numeric'
                              maxLength={6}
                              className='pl-10 pr-10 h-12 text-base'
                              onKeyPress={(e) => {
                                if (!/[0-9]/.test(e.key)) {
                                  e.preventDefault()
                                }
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                  form.handleSubmit(handleLogin)()
                                }
                              }}
                              onChange={(e) => {
                                const value = e.target.value.replace(
                                  /[^0-9]/g,
                                  ''
                                )
                                field.onChange(value)
                              }}
                            />
                          </FormControl>

                          <button
                            type='button'
                            onClick={() => setShowPassword(!showPassword)}
                            className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600'>
                            {showPassword ? (
                              <EyeOff className='w-5 h-5' />
                            ) : (
                              <Eye className='w-5 h-5' />
                            )}
                          </button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* 로그인 유지 체크박스 */}
                {/* <div className='flex items-center space-x-2'>
                  <Checkbox
                    id='keepLoggedIn'
                    checked={keepLoggedIn}
                    onCheckedChange={(e) => setKeepLoggedIn(e as boolean)}
                    className='data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white dark:data-[state=checked]:border-blue-700 dark:data-[state=checked]:bg-blue-700'
                  />
                  <Label
                    htmlFor='keepLoggedIn'
                    className='text-sm text-gray-600'>
                    로그인 상태 유지
                  </Label>
                </div> */}

                {/* 로그인 버튼 */}
                <Button
                  type='submit'
                  variant={'confirm'}
                  className='w-full h-12'>
                  로그인
                </Button>
              </form>
            </Form>

            {/* 추가 링크들 */}
            {/* <div className='mt-6 space-y-3'>
              <div className='flex justify-between text-sm'>
                <div className='text-center'>
                  <p className='text-sm text-gray-600'>
                    계정이 없으신가요?{' '}
                    <button
                      onClick={() => navigate('/admin/signup')}
                      className='text-blue-600 hover:text-blue-700 font-medium'>
                      회원가입
                    </button>
                  </p>
                </div>
                <button
                  onClick={handleForgotPassword}
                  className='text-gray-600 hover:text-gray-700'>
                  비밀번호 찾기
                </button>
              </div>
            </div> */}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default AdminSignIn
